"""Testes da validação e ordenação das chaves de tradução."""

from __future__ import annotations

import json
from pathlib import Path

import pytest
from sort_translation_keys import (
    METADATA,
    check_files,
    key_error,
    load_messages,
    placeholders,
    sorted_messages,
    validate_files,
)


def write_locale(directory: Path, name: str, messages: dict[str, object]) -> Path:
    """Escreve um arquivo de mensagens com os metadados padrão."""
    path = directory / name
    path.write_text(
        json.dumps({**METADATA, **messages}, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    return path


def test_sorted_messages_keeps_metadata_first() -> None:
    """Metadados vêm primeiro e o resto sai em ordem alfabética."""
    data = {"pdv_order_title": "Pedido", **METADATA, "auth_sign_in": "Entrar"}
    assert list(sorted_messages(data)) == [
        "$schema",
        "$comment",
        "auth_sign_in",
        "pdv_order_title",
    ]


@pytest.mark.parametrize(
    "key",
    ["auth_session_expired", "ingredients_search_placeholder", "pdv_share_singular"],
)
def test_readable_keys_are_accepted(key: str) -> None:
    """Chave snake_case com prefixo de contexto passa."""
    assert key_error(key) is None


@pytest.mark.parametrize(
    "key",
    [
        "msg_00e88c55a21e",
        "auth_00e88c55a21e",
        "Entrar",
        "auth-sign-in",
        "auth__sign_in",
        "sign_in_",
        "entrar",
    ],
)
def test_hash_and_off_pattern_keys_are_rejected(key: str) -> None:
    """Hash e chave fora do padrão snake_case com contexto falham."""
    assert key_error(key) is not None


def test_placeholders_extracts_names() -> None:
    """Placeholders são extraídos pelo nome, sem duplicar."""
    assert placeholders("{p0} itens · atualizado {p1} ({p0})") == {"p0", "p1"}
    assert placeholders("sem placeholder") == set()


def test_parity_missing_key_fails_even_with_write(tmp_path: Path) -> None:
    """Chave faltando num idioma falha mesmo com --write."""
    pt = write_locale(tmp_path, "pt-BR.json", {"auth_sign_in": "Entrar"})
    en = write_locale(tmp_path, "en.json", {})
    errors = validate_files({pt: load_messages(pt), en: load_messages(en)})
    assert any("auth_sign_in" in error and "faltando" in error for error in errors)
    assert not check_files((pt,), write=True)


def test_placeholder_mismatch_between_locales_fails(tmp_path: Path) -> None:
    """Placeholder presente num idioma e ausente no outro falha."""
    pt = write_locale(tmp_path, "pt-BR.json", {"pdv_items_count": "{p0} itens"})
    en = write_locale(tmp_path, "en.json", {"pdv_items_count": "items"})
    errors = validate_files({pt: load_messages(pt), en: load_messages(en)})
    assert any("placeholders" in error for error in errors)
    assert not check_files((pt, en), write=False)


def test_non_contiguous_or_named_placeholders_fail(tmp_path: Path) -> None:
    """Placeholder {p1} sem {p0} e placeholder com nome falham."""
    pt = write_locale(
        tmp_path,
        "pt-BR.json",
        {"pdv_items_count": "{p1} itens", "pdv_total_label": "Total {valor}"},
    )
    en = write_locale(
        tmp_path,
        "en.json",
        {"pdv_items_count": "{p1} items", "pdv_total_label": "Total {valor}"},
    )
    errors = validate_files({pt: load_messages(pt), en: load_messages(en)})
    assert any("contíguos" in error for error in errors)
    assert any("inválidos" in error for error in errors)


def test_write_fixes_order_and_metadata(tmp_path: Path) -> None:
    """--write ordena as chaves e insere os metadados padrão."""
    pt = tmp_path / "pt-BR.json"
    pt.write_text(
        json.dumps({"pdv_order_title": "Pedido", "auth_sign_in": "Entrar"}) + "\n",
        encoding="utf-8",
    )
    en = tmp_path / "en.json"
    en.write_text(
        json.dumps({"pdv_order_title": "Order", "auth_sign_in": "Sign in"}) + "\n",
        encoding="utf-8",
    )
    assert not check_files((pt,), write=False)
    assert check_files((pt,), write=True)
    for path in (pt, en):
        assert list(load_messages(path)) == [
            "$schema",
            "$comment",
            "auth_sign_in",
            "pdv_order_title",
        ]
    assert check_files((pt,), write=False)


def test_duplicate_keys_in_json_are_rejected(tmp_path: Path) -> None:
    """Chave duplicada no JSON não passa despercebida."""
    pt = tmp_path / "pt-BR.json"
    pt.write_text('{"auth_sign_in": "Entrar", "auth_sign_in": "Acessar"}\n', "utf-8")
    with pytest.raises(ValueError, match="duplicada"):
        load_messages(pt)
