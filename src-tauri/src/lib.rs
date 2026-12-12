//! Configuração compartilhada da aplicação Tauri.

#![deny(missing_docs)]

#[cfg_attr(mobile, tauri::mobile_entry_point)]
/// Inicia o runtime da aplicação desktop.
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_sql::Builder::default().build())
        .run(tauri::generate_context!())
        .expect("erro ao iniciar a aplicação");
}
