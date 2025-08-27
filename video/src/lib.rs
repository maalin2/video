use wasm_bindgen::prelude::*;

#[wasm_bindgen]
// this is in js
extern "C" {
    fn alert(s: &str);
}

#[wasm_bindgen]
pub fn greet(name: &str) {
    alert(&format!("hello, {name}!"));
}
