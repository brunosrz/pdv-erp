// Source strings map only presentation text; domain values stay unchanged.
import * as m from "./paraglide/messages.js";
export const catalog: Record<
  string,
  (inputs: Record<string, unknown>) => string
> = {
  Quantidade: () => m.common_quantity_label(),
  Adicionar: () => m.common_add(),
  "Quantidade inválida": () => m.common_quantity_invalid(),
  "session unavailable": () => m.auth_session_unavailable(),
  "logout pendente": () => m.auth_logout_pending(),
  "Não foi possível entrar. Verifique a conexão e tente novamente.": () =>
    m.auth_sign_in_failed_connection(),
  "Sessão encerrada neste dispositivo; o servidor será avisado quando houver conexão.":
    () => m.auth_signed_out_on_device(),
  "Não foi possível salvar a saída neste dispositivo. Tente novamente.": () =>
    m.auth_sign_out_save_failed(),
  "Validando acesso…": () => m.auth_validating_access(),
  "Sabores da Canastra — sabor caseiro, feito em família": () =>
    m.brand_tagline_full(),
  "Entrar no ERP": () => m.auth_sign_in_erp_title(),
  "Use seu usuário e senha para continuar.": () => m.auth_sign_in_hint(),
  "Usuário ": () => m.auth_username_label(),
  "Senha ": () => m.auth_password_label(),
  "Ocultar senha": () => m.auth_hide_password(),
  "Mostrar senha": () => m.auth_show_password(),
  "Aguarde…": () => m.common_please_wait(),
  Entrar: () => m.auth_sign_in(),
  "Conectado como ": () => m.auth_signed_in_as(),
  "Sair ": () => m.auth_sign_out(),
  "Online · {p0} ajuste(s) na fila": (inputs) =>
    m.sync_online_queued_adjustments({ p0: String(inputs.p0) }),
  "Offline · {p0} ajuste(s) neste dispositivo": (inputs) =>
    m.sync_offline_device_adjustments({ p0: String(inputs.p0) }),
  " · {p0} conflito(s) para revisar": (inputs) =>
    m.sync_conflicts_to_review_suffix({ p0: String(inputs.p0) }),
  "Sincronizando…": () => m.sync_syncing(),
  "Sincronizar agora": () => m.sync_sync_now(),
  "Descartar este ajuste de preço rejeitado?": () =>
    m.sync_discard_rejected_price_adjustment_confirm(),
  "Descartar ajuste rejeitado (": () =>
    m.sync_discard_rejected_adjustment_prefix(),
  "{p0} ingredientes cadastrados.": (inputs) =>
    m.ingredients_registered_count({ p0: String(inputs.p0) }),
  "Ingrediente excluído.": () => m.ingredients_deleted(),
  "Ingrediente e cotação salvos.": () => m.ingredients_saved_with_quote(),
  "Falha ao salvar.": () => m.common_save_failed(),
  "Ingredientes e cotações": () => m.ingredients_title(),
  "Pesquise, cadastre e edite os ingredientes usados nas receitas.": () =>
    m.ingredients_subtitle(),
  "Buscar nome ou fornecedor ": () => m.ingredients_search_placeholder(),
  "Status ": () => m.ingredients_status_filter_label(),
  "Novo ingrediente ": () => m.ingredients_new_button(),
  "Limpar filtros ": () => m.common_clear_filters(),
  "Nome ": () => m.ingredients_name_label(),
  "Unidade base ": () => m.ingredients_base_unit_label(),
  "Quantidade no pacote ": () => m.ingredients_package_quantity_label(),
  "Preço do pacote (centavos) ": () =>
    m.ingredients_package_price_cents_label(),
  "Data da cotação ": () => m.ingredients_quote_date_label(),
  "Deixe o preço vazio quando ainda estiver pendente. Cada edição preserva a cotação anterior no histórico.":
    () => m.ingredients_price_empty_hint(),
  "Salvar ingrediente e cotação ": () => m.ingredients_save_button(),
  "Cancelar ": () => m.common_cancel(),
  "Excluir ingrediente ": () => m.ingredients_delete_button(),
  " de ": () => m.common_of_separator(),
  " ingredientes ": () => m.ingredients_count_suffix(),
  Ingrediente: () => m.ingredients_column_ingredient(),
  Pacote: () => m.ingredients_column_package(),
  Preço: () => m.ingredients_column_price(),
  Fornecedor: () => m.ingredients_column_supplier(),
  Status: () => m.ingredients_column_status(),
  Ação: () => m.common_column_action(),
  Pendente: () => m.ingredients_status_pending(),
  "Editar ": () => m.common_edit(),
  "Nenhum ingrediente encontrado.": () => m.ingredients_none_found(),
  Protótipo: () => m.common_prototype(),
  "Não foi possível atualizar o catálogo local.": () =>
    m.products_local_catalog_update_failed(),
  "{p0} produtos salvos neste dispositivo": (inputs) =>
    m.products_saved_on_device_count({ p0: String(inputs.p0) }),
  "Nenhum catálogo local ainda": () => m.products_no_local_catalog_yet(),
  "{p0} produtos sincronizados com o D1": (inputs) =>
    m.products_synced_with_d1_count({ p0: String(inputs.p0) }),
  "Offline: exibindo o catálogo deste dispositivo.": () =>
    m.products_offline_device_catalog(),
  "Informe um preço válido com até duas casas decimais.": () =>
    m.products_price_invalid_decimals(),
  "Preço salvo localmente; sincronizando com o servidor…": () =>
    m.products_price_saved_locally_syncing(),
  "Preço enfileirado neste dispositivo para sincronizar quando voltar a internet.":
    () => m.products_price_queued_offline(),
  "Preço atualizado no D1 e registrado no histórico.": () =>
    m.products_price_updated_in_d1(),
  "Conflito: o servidor tem outro preço. Recarregue o catálogo e revise antes de tentar novamente.":
    () => m.products_price_conflict_reload(),
  "Preço aguardando uma sessão válida para sincronizar.": () =>
    m.products_price_waiting_valid_session(),
  "Preço salvo neste dispositivo e aguardando sincronização.": () =>
    m.products_price_saved_waiting_sync(),
  "Não foi possível salvar o preço.": () => m.products_price_save_failed(),
  Produtos: () => m.products_title(),
  "Catálogo do bar com preços, categorias, custos e fichas técnicas.": () =>
    m.products_subtitle(),
  "Buscar produto": () => m.products_search_label(),
  "Nome, código de barras ou código auxiliar": () =>
    m.products_search_placeholder(),
  "Catálogo de produtos": () => m.products_catalog_title(),
  Venda: () => m.products_column_sale_price(),
  Custo: () => m.products_column_cost(),
  "Editar preço ": () => m.products_edit_price_button(),
  "Nenhum produto no catálogo local": () => m.products_none_in_local_catalog(),
  "Conecte-se para carregar os produtos cadastrados no banco de dados.": () =>
    m.products_connect_to_load(),
  "Editar preço": () => m.products_edit_price_title(),
  Fechar: () => m.common_close(),
  "× ": () => m.common_close_symbol(),
  "Preço de venda (R$)": () => m.products_sale_price_brl_label(),
  "Sem internet, o valor fica disponível neste dispositivo e entra na fila de sincronização.":
    () => m.products_price_offline_queue_hint(),
  "Salvando…": () => m.common_saving(),
  "Salvar preço": () => m.products_save_price(),
  "Não foi possível carregar os ingredientes.": () =>
    m.ingredients_load_failed(),
  "Ingredientes indisponíveis. Conecte-se e tente novamente.": () =>
    m.ingredients_unavailable_connect(),
  Ingredientes: () => m.ingredients_view_title(),
  "Consulte os insumos e suas cotações atuais.": () =>
    m.ingredients_view_subtitle(),
  "Buscar ingrediente ": () => m.ingredients_search_label(),
  "Pacote: ": () => m.ingredients_package_prefix(),
  "Preço pendente": () => m.ingredients_price_pending(),
  "A quantidade do pacote não indica a quantidade disponível em estoque.": () =>
    m.ingredients_package_quantity_stock_hint(),
  "Consultando…": () => m.finance_loading(),
  "Não foi possível consultar o financeiro.": () => m.finance_load_failed(),
  "Período consultado: {p0} a {p1}.": (inputs) =>
    m.finance_period_selected({ p0: String(inputs.p0), p1: String(inputs.p1) }),
  "Financeiro indisponível.": () => m.finance_unavailable(),
  Financeiro: () => m.finance_title(),
  "Movimentações registradas no período.": () => m.finance_subtitle(),
  "De ": () => m.finance_from_label(),
  "Até ": () => m.finance_to_label(),
  Tipo: () => m.finance_type_label(),
  Todos: () => m.finance_type_all(),
  Compra: () => m.finance_type_purchase(),
  Gasto: () => m.finance_type_expense(),
  Ajuste: () => m.finance_type_adjustment(),
  "Consultar ": () => m.finance_search_button(),
  Lançamentos: () => m.finance_transactions_title(),
  "Exibindo os 500 lançamentos mais recentes; reduza o período para consultar os demais.":
    () => m.finance_transactions_limit_hint(),
  "Nenhum lançamento encontrado.": () => m.finance_none_found(),
  " · Venda cancelada": () => m.finance_canceled_sale_suffix(),
  "Os totais excluem vendas canceladas; seus lançamentos permanecem identificados na lista para auditoria. Compras e gastos refletem os lançamentos registrados; estes valores não representam lucro. ":
    () => m.finance_totals_note(),
  Ajustes: () => m.settings_title(),
  "Preferências deste dispositivo e informações sobre a aplicação.": () =>
    m.settings_subtitle(),
  Preferências: () => m.settings_preferences_title(),
  "{p0} receitas cadastradas.": (inputs) =>
    m.recipes_registered_count({ p0: String(inputs.p0) }),
  "Receita excluída.": () => m.recipes_deleted(),
  "Receita salva. Custos recalculados.": () =>
    m.recipes_saved_costs_recalculated(),
  Receitas: () => m.recipes_title(),
  "Composição, rendimento e custos calculados pelas cotações atuais.": () =>
    m.recipes_subtitle(),
  "Buscar receita ": () => m.recipes_search_label(),
  "Nova receita ": () => m.recipes_new_button(),
  "Produto vinculado ": () => m.recipes_linked_product_label(),
  "Sem vínculo — receita base": () => m.recipes_no_link_base_recipe(),
  "Versão ": () => m.recipes_version_label(),
  "Rendimento (unidades) ": () => m.recipes_yield_units_label(),
  "Fonte ": () => m.recipes_source_label(),
  "Modo de preparo ": () => m.recipes_preparation_label(),
  "Item ": () => m.recipes_item_label(),
  "Ingrediente ": () => m.recipes_ingredient_label(),
  Selecione: () => m.common_select(),
  "Quantidade (": () => m.recipes_quantity_prefix(),
  "Etapa ": () => m.recipes_stage_label(),
  "Remover item ": () => m.recipes_remove_item_button(),
  "Adicionar ingrediente ": () => m.recipes_add_ingredient_button(),
  "Salvar receita ": () => m.recipes_save_button(),
  "Excluir receita ": () => m.recipes_delete_button(),
  " · rendimento ": () => m.recipes_yield_suffix(),
  " · custo ": () => m.recipes_cost_suffix(),
  "Custo do lote: ": () => m.recipes_batch_cost_prefix(),
  "Custo unitário: ": () => m.recipes_unit_cost_prefix(),
  "Revisar: ": () => m.recipes_review_prefix(),
  "Editar receita ": () => m.recipes_edit_button(),
  "{p0} produtos cadastrados.": (inputs) =>
    m.products_registered_count({ p0: String(inputs.p0) }),
  "Produto salvo.": () => m.products_saved(),
  "Cadastro de produtos": () => m.products_registration_title(),
  "Produtos ativos e inativos, códigos, preços e categorias.": () =>
    m.products_registration_subtitle(),
  "Buscar produto ": () => m.products_registration_search_label(),
  "Novo produto ": () => m.products_new_button(),
  "Nova categoria ": () => m.products_new_category_button(),
  "Cadastrar categoria ": () => m.products_add_category_button(),
  "Editar produto": () => m.products_edit_title(),
  "Novo produto": () => m.products_new_title(),
  "Categoria ": () => m.products_category_label(),
  "Preço de venda (centavos)": () => m.products_sale_price_cents_label(),
  "Custo unitário (centavos)": () => m.products_unit_cost_cents_label(),
  "Disponível para venda ": () => m.products_available_for_sale_label(),
  "Preço e custo vazios permanecem pendentes.": () =>
    m.products_empty_price_cost_pending_hint(),
  "Salvar produto ": () => m.products_save_button(),
  "{p0} {p1} {p2}": (inputs) =>
    m.common_three_values({
      p0: String(inputs.p0),
      p1: String(inputs.p1),
      p2: String(inputs.p2),
    }),
  Ativo: () => m.products_status_active(),
  Inativo: () => m.products_status_inactive(),
  "Sabores da Canastra": () => m.brand_name(),
  "Gestão do bar": () => m.erp_bar_management(),
  ERP: () => m.erp_name(),
  "Cadastros, operação e acompanhamento financeiro em um só lugar.": () =>
    m.erp_home_subtitle(),
  "Áreas do ERP": () => m.erp_areas_label(),
  "Área do sistema": () => m.erp_system_area_label(),
  "Use a navegação inferior para acessar as áreas do ERP.": () =>
    m.erp_bottom_navigation_hint(),
  "Não foi possível encerrar a sessão no servidor. Tente novamente.": () =>
    m.auth_sign_out_server_failed(),
  "Não foi possível encerrar a sessão. Tente novamente.": () =>
    m.auth_sign_out_failed(),
  "Entrar no PDV": () => m.auth_sign_in_pdv_title(),
  Online: () => m.pdv_online(),
  Offline: () => m.pdv_offline(),
  "{p0} pendente{p1} na fila": (inputs) =>
    m.pdv_pending_in_queue({ p0: String(inputs.p0), p1: String(inputs.p1) }),
  "Fila em dia": () => m.pdv_queue_up_to_date(),
  "Sem internet. A venda será salva neste dispositivo e sincronizada quando a conexão voltar. ":
    () => m.pdv_offline_sale_saved_hint(),
  "Nova versão disponível.": () => m.pdv_new_version_available(),
  "Sincronize as vendas pendentes antes de atualizar.": () =>
    m.pdv_sync_before_update_hint(),
  "Atualizar agora ": () => m.pdv_update_now_button(),
  "Ajustes do PDV": () => m.pdv_settings_title(),
  "Preferências locais e estado do dispositivo.": () =>
    m.pdv_settings_subtitle(),
  Dispositivo: () => m.pdv_device_title(),
  "Dados offline": () => m.pdv_offline_data_title(),
  "O catálogo, rascunho e fila usam armazenamento local. Operações pendentes não podem ser apagadas sem sincronização ou resolução. ":
    () => m.pdv_offline_data_hint(),
  "Histórico indisponível ({p0}).": (inputs) =>
    m.pdv_history_unavailable_reason({ p0: String(inputs.p0) }),
  "Não foi possível consultar o histórico.": () => m.pdv_history_load_failed(),
  "Falha ao solicitar cancelamento.": () => m.pdv_cancel_request_failed(),
  "Versão de pagamento inválida.": () => m.pdv_payment_version_invalid(),
  "Falha ao corrigir os pagamentos.": () => m.pdv_payment_correction_failed(),
  "Vendas e sincronização": () => m.pdv_sales_and_sync_title(),
  Histórico: () => m.pdv_history_title(),
  "O histórico do servidor só é carregado online; offline aparecem as operações deste dispositivo.":
    () => m.pdv_history_offline_hint(),
  "Sincronizar agora ": () => m.pdv_history_sync_now_button(),
  Período: () => m.pdv_period_label(),
  "Histórico remoto": () => m.pdv_remote_history_title(),
  "Modo offline": () => m.pdv_offline_mode_title(),
  "Carregando…": () => m.common_loading_ellipsis(),
  Filtrar: () => m.common_filter(),
  "Resumo das vendas carregadas": () => m.pdv_loaded_sales_summary_label(),
  "O histórico está limitado a 500 vendas. Reduza o período para obter totais completos.":
    () => m.pdv_history_limit_hint(),
  " vendas · Bruto ": () => m.pdv_sales_gross_suffix(),
  " · Taxas ": () => m.pdv_fees_suffix(),
  " · Recebido ": () => m.pdv_received_suffix(),
  "Recebido por forma de pagamento": () =>
    m.pdv_received_by_payment_method_title(),
  "Itens vendidos": () => m.pdv_items_sold_title(),
  "Venda local ": () => m.pdv_local_sale_prefix(),
  "{p0}× {p1}": (inputs) =>
    m.common_quantity_times_item({
      p0: String(inputs.p0),
      p1: String(inputs.p1),
    }),
  "Pagamentos: ": () => m.pdv_payments_prefix(),
  "{p0} {p1}": (inputs) =>
    m.common_two_values({ p0: String(inputs.p0), p1: String(inputs.p1) }),
  " · versão": () => m.pdv_version_suffix(),
  "Cancelada: ": () => m.pdv_canceled_prefix(),
  "Líquido ": () => m.pdv_net_prefix(),
  "Corrigir pagamento ": () => m.pdv_correct_payment_button(),
  "Cancelar venda ": () => m.pdv_cancel_sale_button(),
  "Nova versão dos pagamentos": () => m.pdv_new_payment_version_title(),
  "Forma ": () => m.pdv_payment_method_label(),
  "Valor (centavos) ": () => m.pdv_amount_cents_label(),
  "Motivo obrigatório ": () => m.pdv_correction_reason_label(),
  "Voltar ": () => m.common_back(),
  "Salvar correção ": () => m.pdv_save_correction_button(),
  "Nenhuma venda no período.": () => m.pdv_no_sales_in_period(),
  "Sem vendas remotas disponíveis offline.": () =>
    m.pdv_no_remote_sales_offline(),
  "Fila neste dispositivo": () => m.pdv_device_queue_title(),
  " operação(ões)": () => m.pdv_operations_suffix(),
  "Remover para continuar ": () => m.pdv_remove_to_continue_button(),
  "Nenhuma operação pendente.": () => m.pdv_no_pending_operations(),
  "{p0} itens salvos neste dispositivo": (inputs) =>
    m.pdv_items_saved_on_device_count({ p0: String(inputs.p0) }),
  "{p0} itens · atualizado {p1}": (inputs) =>
    m.pdv_items_updated_at({ p0: String(inputs.p0), p1: String(inputs.p1) }),
  "Conecte-se uma vez para carregar o catálogo neste dispositivo.": () =>
    m.pdv_connect_once_to_load_catalog(),
  "{p0} itens locais · pode estar desatualizado": (inputs) =>
    m.pdv_local_items_may_be_outdated({ p0: String(inputs.p0) }),
  "Não foi possível iniciar o PDV.": () => m.pdv_start_failed(),
  "Inclua itens e confira se os pagamentos reconciliam com o total.": () =>
    m.pdv_sale_items_payments_hint(),
  "Os pagamentos da parte {p0} precisam totalizar {p1}.": (inputs) =>
    m.pdv_share_payments_must_total({
      p0: String(inputs.p0),
      p1: String(inputs.p1),
    }),
  "A venda contém dados inválidos e não foi salva. Revise os itens e pagamentos.":
    () => m.pdv_sale_invalid_data_not_saved(),
  "Venda salva. Sincronizando com o servidor…": () =>
    m.pdv_sale_saved_syncing(),
  "Venda salva neste dispositivo para sincronizar quando a internet voltar.":
    () => m.pdv_sale_saved_on_device_offline(),
  "Sincronização concluída; confira o estado na fila.": () =>
    m.pdv_sync_completed_check_queue(),
  "A venda ficou salva; a sincronização será retomada quando possível.": () =>
    m.pdv_sale_saved_sync_will_resume(),
  "Não foi possível salvar a venda neste dispositivo.": () =>
    m.pdv_sale_save_failed(),
  "Descartar os itens e os pagamentos deste rascunho?": () =>
    m.pdv_discard_draft_confirm(),
  "Frente de caixa": () => m.pdv_checkout_title(),
  "Nova venda": () => m.pdv_new_sale_title(),
  "{p0} itens atualizados": (inputs) =>
    m.pdv_updated_items_count({ p0: String(inputs.p0) }),
  "Atualizar catálogo ": () => m.pdv_refresh_catalog_button(),
  " no dispositivo": () => m.pdv_on_device_suffix(),
  "Buscar por código ou nome ": () => m.pdv_search_by_code_or_name_label(),
  "Código de barras, auxiliar ou nome": () => m.pdv_search_placeholder(),
  "Barras: ": () => m.pdv_barcode_prefix(),
  " · Auxiliar: ": () => m.pdv_auxiliary_code_suffix(),
  "Venda ": () => m.pdv_sale_price_prefix(),
  "Custo ": () => m.pdv_cost_prefix(),
  pendente: () => m.pdv_price_pending_suffix(),
  "Nenhum produto corresponde à busca.": () =>
    m.pdv_no_product_matches_search(),
  "Carregue o catálogo quando estiver online para vender sem rede depois.":
    () => m.pdv_load_catalog_online_hint(),
  Pedido: () => m.pdv_order_title(),
  "Limpar rascunho ": () => m.pdv_clear_draft_button(),
  " por unidade": () => m.pdv_per_unit_suffix(),
  "Qtd. ": () => m.pdv_quantity_abbreviation(),
  "Remover {p0}": (inputs) =>
    m.pdv_remove_item_label({ p0: String(inputs.p0) }),
  "Pesquise e toque em um produto para adicionar.": () =>
    m.pdv_search_and_tap_hint(),
  "Cliente (opcional) ": () => m.pdv_customer_optional_label(),
  "Observação ": () => m.pdv_note_label(),
  Subtotal: () => m.pdv_subtotal_label(),
  "Pagamento definido ao finalizar": () => m.pdv_payment_at_checkout_hint(),
  "Finalizar venda · ": () => m.pdv_checkout_button_prefix(),
  "Venda registrada no dispositivo.": () => m.pdv_sale_recorded_on_device(),
  "Imprimir notinha ": () => m.pdv_print_receipt_button(),
  "Fechar notinha": () => m.pdv_close_receipt_label(),
  "Comprovante não fiscal": () => m.pdv_non_fiscal_receipt_title(),
  " × ": () => m.common_times_separator(),
  Total: () => m.common_total_label(),
  "Cliente: ": () => m.pdv_customer_prefix(),
  "Pagamento: ": () => m.pdv_payment_prefix(),
  "Documento sem valor fiscal.": () => m.pdv_not_tax_document(),
  "Concluir pedido": () => m.pdv_complete_order_button(),
  "Forma de pagamento": () => m.pdv_payment_method_title(),
  "Fechar pagamento": () => m.pdv_close_payment_label(),
  "Taxas: débito ": () => m.pdv_fees_debit_prefix(),
  "%; crédito": () => m.pdv_fees_credit_suffix(),
  "Dividir em partes iguais ": () => m.pdv_split_equal_shares_label(),
  partes: () => m.pdv_shares_plural(),
  parte: () => m.pdv_share_singular(),
  "Definir valores diferentes por parte ": () =>
    m.pdv_different_amounts_per_share_label(),
  "A soma das partes precisa ser igual ao total da venda (": () =>
    m.pdv_shares_sum_must_match_total_prefix(),
  "Parte ": () => m.pdv_share_label(),
  "Valor da parte (R$) ": () => m.pdv_share_amount_brl_label(),
  "+ Meio ": () => m.pdv_add_payment_method_button(),
  "Valor (R$) ": () => m.pdv_amount_brl_label(),
  "Remover forma de pagamento": () => m.pdv_remove_payment_method_label(),
  "Venda bruta ": () => m.pdv_gross_sales_label(),
  "Taxas ": () => m.pdv_fees_label(),
  "Recebido líquido ": () => m.pdv_net_received_label(),
  "Pagamentos ": () => m.pdv_payments_label(),
  "Voltar ao pedido ": () => m.pdv_back_to_order_button(),
  "Confirmar pagamento": () => m.pdv_confirm_payment_button(),
  "Sincronizando operações em ordem…": () =>
    m.sync_syncing_operations_in_order(),
  "Sincronização concluída. Confira os estados de cada operação.": () =>
    m.sync_completed_check_statuses(),
  "Não foi possível sincronizar agora. As operações continuam salvas neste dispositivo.":
    () => m.sync_failed_operations_saved(),
  "Fila de sincronização": () => m.sync_queue_title(),
  "Operações locais são enviadas em ordem e mantêm o mesmo identificador nas tentativas.":
    () => m.sync_queue_hint(),
  "Nenhuma operação na fila": () => m.sync_queue_empty_title(),
  "Vendas e ajustes salvos neste dispositivo aparecerão aqui até serem sincronizados.":
    () => m.sync_queue_empty_hint(),
  "ID da operação: ": () => m.sync_operation_id_prefix(),
  "Tentar novamente": () => m.common_try_again(),
  "Navegação principal": () => m.nav_main_label(),
  "Recolher navegação": () => m.nav_collapse_label(),
  "Expandir navegação": () => m.nav_expand_label(),
  Recolher: () => m.nav_collapse(),
  "Alternar tema claro e escuro": () => m.settings_toggle_theme_label(),
  Tema: () => m.settings_theme_label(),
  Claro: () => m.settings_theme_light(),
  Escuro: () => m.settings_theme_dark(),
  Sistema: () => m.settings_theme_system(),
  "Idioma e tema são compartilhados entre ERP e PDV neste navegador.": () =>
    m.settings_shared_language_theme_hint(),
  Dinheiro: () => m.payment_method_cash(),
  Débito: () => m.payment_method_debit(),
  Crédito: () => m.payment_method_credit(),
  Pix: () => m.payment_method_pix(),
  Outro: () => m.payment_method_other(),
  Confirmado: () => m.status_confirmed(),
  Estimado: () => m.status_estimated(),
  Desatualizado: () => m.status_outdated(),
  Todas: () => m.category_all(),
  Salgados: () => m.category_savory_snacks(),
  Bebidas: () => m.category_drinks(),
  Doces: () => m.category_sweets(),
  Molhos: () => m.category_sauces(),
  "Lanches/Hambúrgueres": () => m.category_sandwiches_burgers(),
  Pizzas: () => m.category_pizzas(),
  Porções: () => m.category_portions(),
  Outros: () => m.category_others(),
  "sale.create": () => m.sync_operation_sale_create(),
  "sale.cancel": () => m.sync_operation_sale_cancel(),
  "sale.adjust_payments": () => m.sync_operation_sale_adjust_payments(),
  pending: () => m.sync_status_pending(),
  synced: () => m.sync_status_synced(),
  syncing: () => m.sync_status_syncing(),
  conflict: () => m.sync_status_conflict(),
  blocked_auth: () => m.sync_status_blocked_auth(),
  rejected_duplicate: () => m.sync_status_rejected_duplicate(),
  error: () => m.sync_status_error(),
  Idioma: () => m.settings_language_label(),
  Português: () => m.settings_language_portuguese(),
  Inglês: () => m.settings_language_english(),
  Início: () => m.nav_home(),
  Pedidos: () => m.nav_orders(),
  Fila: () => m.nav_queue(),
  Cadastros: () => m.nav_registration(),
  Estoque: () => m.nav_stock(),
  Produto: () => m.common_product(),
  Categoria: () => m.common_category(),
  Detalhes: () => m.common_details(),
  Unidade: () => m.common_unit(),
  "Código de barras": () => m.common_barcode(),
  "Código auxiliar": () => m.common_auxiliary_code(),
  Observações: () => m.common_notes(),
  Carregando: () => m.common_loading(),
  "Carregando catálogo…": () => m.products_catalog_loading(),
  "Não foi possível carregar": () => m.common_load_failed(),
  "Não foi possível entrar.": () => m.auth_sign_in_failed(),
  "Usuário ou senha inválidos.": () => m.auth_invalid_credentials(),
  "Editar ingrediente": () => m.ingredients_edit_title(),
  "Novo ingrediente": () => m.ingredients_new_title(),
  "Editar receita": () => m.recipes_edit_title(),
  "Nova receita": () => m.recipes_new_title(),
  "Fornecedor ": () => m.ingredients_supplier_label(),
  Catalogo: () => m.nav_catalog(),
  Saldo: () => m.finance_balance_label(),
  Vendas: () => m.finance_sales_label(),
  Compras: () => m.finance_purchases_label(),
  Gastos: () => m.finance_expenses_label(),
  Operação: () => m.nav_operations(),
  "Produtos, ingredientes e fornecedores.": () =>
    m.erp_registration_area_description(),
  "Receitas, estoque, compras e produção.": () =>
    m.erp_operations_area_description(),
  "Custos, despesas, vendas e resultados.": () =>
    m.erp_finance_area_description(),
  "Venda idêntica já registrada.": () => m.sync_sale_already_recorded(),
  "Conflito; revise antes de reenviar.": () =>
    m.sync_conflict_review_before_resend(),
  "Servidor indisponível; nova tentativa pendente.": () =>
    m.sync_server_unavailable_retry_pending(),
  "Operação rejeitada; revise os dados.": () =>
    m.sync_operation_rejected_review_data(),
  "Sua sessão expirou. Entre novamente para sincronizar.": () =>
    m.auth_session_expired(),
  "Sabor caseiro, feito em família!": () => m.brand_tagline(),
};
