use std::io::{BufRead, BufReader, Write};
use std::process::{Child, Command, Stdio};
use std::sync::{Arc, Mutex};
use std::thread;

use tauri::{Manager, State, Emitter};

struct ShellState(Arc<Mutex<Option<Child>>>);

#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Anmol's test function!", name)
}

#[tauri::command]
async fn start_shell(shell_type: String, app_handle: tauri::AppHandle) -> Result<(), String> {
    let state: State<'_, ShellState> = app_handle.state();
    let mut guard = state.0.lock().unwrap();

    if guard.is_some() {
        return Err("Shell already running".to_string());
    }

    let shell_cmd = match shell_type.as_str() {
        "powershell" => "powershell.exe",
        "cmd" => "cmd.exe",
        _ => return Err("Invalid shell type".to_string()),
    };

    let mut child = Command::new(shell_cmd)
        .stdin(Stdio::piped())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .spawn()
        .map_err(|e| e.to_string())?;

    let app_handle_clone = app_handle.clone();

    // stdout thread
    if let Some(stdout) = child.stdout.take() {
        thread::spawn(move || {
            let reader = BufReader::new(stdout);
            for line in reader.lines() {
                if let Ok(output) = line {
                    let _ = app_handle_clone.emit("shell_output", output);
                }
            }
        });
    }

    // stderr thread
    let app_handle_clone = app_handle.clone();
    if let Some(stderr) = child.stderr.take() {
        thread::spawn(move || {
            let reader = BufReader::new(stderr);
            for line in reader.lines() {
                if let Ok(err) = line {
                    let _ = app_handle_clone.emit("shell_error", err);
                }
            }
        });
    }

    *guard = Some(child);
    Ok(())
}

#[tauri::command]
async fn send_command(command: String, app_handle: tauri::AppHandle) -> Result<(), String> {
    let state: State<'_, ShellState> = app_handle.state();
    let mut guard = state.0.lock().unwrap();

    if let Some(child) = guard.as_mut() {
        if let Some(stdin) = &mut child.stdin {
            writeln!(stdin, "{}", command).map_err(|e| e.to_string())?;
            stdin.flush().map_err(|e| e.to_string())?;
            Ok(())
        } else {
            Err("No stdin available".to_string())
        }
    } else {
        Err("No shell running".to_string())
    }
}

#[tauri::command]
async fn stop_shell(app_handle: tauri::AppHandle) -> Result<(), String> {
    let state: State<'_, ShellState> = app_handle.state();
    let mut guard = state.0.lock().unwrap();

    if let Some(mut child) = guard.take() {
        child.kill().map_err(|e| e.to_string())?;
        Ok(())
    } else {
        Err("No shell running".to_string())
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .manage(ShellState(Arc::new(Mutex::new(None))))
        .invoke_handler(tauri::generate_handler![
            start_shell,
            send_command,
            stop_shell,
            greet
        ])
        .run(tauri::generate_context!())
        .expect("error while running Tauri application");
}
