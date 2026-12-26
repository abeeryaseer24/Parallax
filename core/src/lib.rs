//! The heavy experiments. Everything is stepped from forces, fields and waves.
mod labs;
/// Grows the memory once at the start. Growing later would cut off arrays shared with the page.
#[no_mangle] pub extern "C" fn reserve(bytes: usize) { let v: Vec<u8> = Vec::with_capacity(bytes); core::hint::black_box(v.as_ptr()); }
