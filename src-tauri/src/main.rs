//! Ponto de entrada do programa desktop.

#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    fixa_app::run();
}
