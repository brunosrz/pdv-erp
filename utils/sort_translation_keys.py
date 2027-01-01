"""Validate and deterministically sort Sabores da Canastra translation message keys.

Garante, para todos os arquivos de mensagens de um mesmo diretório:

- metadados (``$schema``/``$comment``) primeiro, com os valores padrão;
- chaves de tradução em ordem alfabética determinística;
- paridade de chaves entre os idiomas (chave faltando em um deles falha);
- padrão de chave legível: ``snake_case`` com prefixo de contexto
  (``auth_session_expired``), nunca ``msg_<hash>`` nem segmento com cara de hash;
- placeholders ``{p0}``, ``{p1}``, ... idênticos entre os idiomas e
  contíguos a partir de ``{p0}``.

``--write`` corrige ordem e metadados; paridade, padrão de chave e
placeholders falham mesmo com ``--write``.
"""

from __future__ import annotations

import argparse
import json
import re
from pathlib import Path
from typing import Final

METADATA: Final = {
    "$schema": "https://inlang.com/schema/inlang-message-format",
    "$comment": (
        "Novas chaves devem ser adicionadas em ordem alfabética; "
        "use `python3 utils/sort_translation_keys.py --write`."
    ),
}
METADATA_KEYS: Final = tuple(METADATA)
DEFAULT_FILES: Final = tuple(
    sorted(
        file
        for directory in ("packages/i18n/messages",)
        for file in Path(directory).glob("*.json")
    )
)

# snake_case com prefixo de contexto: pelo menos dois segmentos, cada um
# começando com letra minúscula (auth_session_expired, pdv_share_singular).
_KEY_PATTERN: Final = re.compile(r"[a-z][a-z0-9]*(_[a-z][a-z0-9]*)+")
# msg_<hash> e qualquer segmento que pareça hash hexadecimal são proibidos:
# chave tem que ser legível, derivada do texto/contexto.
_HASH_KEY_PATTERN: Final = re.compile(r"msg_[0-9a-f]+")
_HASH_SEGMENT_PATTERN: Final = re.compile(r"(?=.*[0-9])(?=.*[a-f])[0-9a-f]{8,}")
_PLACEHOLDER_PATTERN: Final = re.compile(r"\{([^{}]+)\}")
_PLACEHOLDER_NAME_PATTERN: Final = re.compile(r"p[0-9]+")


def sorted_messages(data: dict[str, object]) -> dict[str, object]:
    """Keep metadata first and sort every translation key lexicographically."""
    metadata = {key: data[key] for key in METADATA_KEYS if key in data}
    messages = {key: data[key] for key in data if key not in metadata}
    return {**metadata, **dict(sorted(messages.items(), key=lambda item: item[0]))}


def key_error(key: str) -> str | None:
    """Return why a translation key breaks the naming standard, if it does."""
    if _HASH_KEY_PATTERN.fullmatch(key) or any(
        _HASH_SEGMENT_PATTERN.fullmatch(segment) for segment in key.split("_")
    ):
        return (
            f"chave {key!r} parece hash; use um nome legível em snake_case "
            "com prefixo de contexto (ex.: auth_session_expired)"
        )
    if not _KEY_PATTERN.fullmatch(key):
        return (
            f"chave {key!r} fora do padrão snake_case com prefixo de contexto "
            "(ex.: auth_session_expired, ingredients_search_placeholder)"
        )
    return None


def placeholders(value: str) -> set[str]:
    """Return the placeholder names (``p0``, ``p1``, ...) used in a message."""
    return set(_PLACEHOLDER_PATTERN.findall(value))


def _reject_duplicate_keys(pairs: list[tuple[str, object]]) -> dict[str, object]:
    data: dict[str, object] = {}
    for key, value in pairs:
        if key in data:
            raise ValueError(f"chave duplicada no JSON: {key!r}")
        data[key] = value
    return data


def load_messages(path: Path) -> dict[str, object]:
    """Load a message file, rejecting duplicates and non-object roots."""
    try:
        data = json.loads(
            path.read_text(encoding="utf-8"),
            object_pairs_hook=_reject_duplicate_keys,
        )
    except (OSError, ValueError) as error:
        raise ValueError(f"arquivo de traduções inválido: {path}: {error}") from error
    if not isinstance(data, dict):
        raise ValueError(f"arquivo de traduções inválido: {path}")
    return data


def expand_locale_files(paths: tuple[Path, ...]) -> tuple[Path, ...]:
    """Include every sibling locale file so parity is always checked.

    O hook de pre-commit pode receber um único arquivo staged; a paridade
    precisa olhar os outros idiomas do mesmo diretório mesmo assim.
    """
    expanded: dict[Path, None] = {}
    for path in paths:
        siblings = sorted(path.parent.glob("*.json")) if path.parent.is_dir() else []
        for sibling in siblings or [path]:
            expanded.setdefault(sibling.resolve(), None)
    return tuple(expanded)


def validate_files(files: dict[Path, dict[str, object]]) -> list[str]:
    """Return every parity, naming, metadata and placeholder violation."""
    errors: list[str] = []
    keys_by_file: dict[Path, set[str]] = {}
    for path, data in files.items():
        for metadata_key, expected in METADATA.items():
            if data.get(metadata_key) != expected:
                errors.append(
                    f"{path}: metadado {metadata_key} ausente ou diferente do "
                    "padrão (rode com --write para corrigir)"
                )
        keys = {key for key in data if key not in METADATA_KEYS}
        keys_by_file[path] = keys
        for key in sorted(keys):
            problem = key_error(key)
            if problem:
                errors.append(f"{path}: {problem}")
            value = data[key]
            if not isinstance(value, str) or not value:
                errors.append(f"{path}: valor de {key!r} deve ser texto não vazio")
                continue
            names = placeholders(value)
            invalid = sorted(
                name for name in names if not _PLACEHOLDER_NAME_PATTERN.fullmatch(name)
            )
            if invalid:
                errors.append(
                    f"{path}: placeholders inválidos em {key!r}: "
                    + ", ".join("{" + name + "}" for name in invalid)
                    + " (use {p0}, {p1}, ...)"
                )
            elif names != {f"p{index}" for index in range(len(names))}:
                errors.append(
                    f"{path}: placeholders de {key!r} devem ser contíguos a "
                    "partir de {p0}; encontrados: "
                    + (", ".join(sorted(names)) or "nenhum")
                )

    all_keys = set().union(*keys_by_file.values()) if keys_by_file else set()
    for path, keys in keys_by_file.items():
        for key in sorted(all_keys - keys):
            present_in = ", ".join(
                str(other)
                for other, other_keys in keys_by_file.items()
                if key in other_keys
            )
            errors.append(
                f"{path}: chave {key!r} faltando neste idioma "
                f"(presente em: {present_in})"
            )

    for key in sorted(all_keys):
        by_file = {
            path: placeholders(value)
            for path, data in files.items()
            if isinstance((value := data.get(key)), str)
        }
        if len({frozenset(names) for names in by_file.values()}) > 1:
            detail = "; ".join(
                f"{path}: {', '.join(sorted(names)) or 'nenhum'}"
                for path, names in by_file.items()
            )
            errors.append(
                f"placeholders de {key!r} diferem entre idiomas ({detail})"
            )
    return errors


def check_files(paths: tuple[Path, ...], *, write: bool) -> bool:
    """Validate locale files together; optionally fix order and metadata."""
    files: dict[Path, dict[str, object]] = {}
    for path in expand_locale_files(paths):
        try:
            files[path] = load_messages(path)
        except ValueError as error:
            print(error)
            return False

    errors = validate_files(files)
    # Metadado ausente/diferente é corrigível com --write; o resto, não.
    fatal = [error for error in errors if "metadado" not in error]
    ordered_ok = True
    for path, data in files.items():
        normalized = sorted_messages({**data, **METADATA})
        if list(data) == list(normalized) and all(
            data.get(key) == value for key, value in METADATA.items()
        ):
            continue
        if write:
            content = json.dumps(normalized, ensure_ascii=False, indent=2) + "\n"
            path.write_text(content, encoding="utf-8")
        else:
            ordered_ok = False
            print(
                f"chaves de tradução fora de ordem ou sem metadados padrão: {path}"
            )
    for error in fatal if write else errors:
        print(error)
    return ordered_ok and not fatal


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("paths", nargs="*", type=Path)
    parser.add_argument("--write", action="store_true")
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    paths = tuple(args.paths) or DEFAULT_FILES
    if not paths:
        print("nenhum arquivo de traduções encontrado")
        return 1
    return 0 if check_files(paths, write=args.write) else 1


if __name__ == "__main__":
    raise SystemExit(main())
