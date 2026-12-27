// Naro 스도쿠 Mac 앱: 게임 파일(../dist)을 창 하나에 그대로 띄웁니다.
fn main() {
    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("Naro 스도쿠를 시작하지 못했습니다");
}
