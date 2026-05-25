fn main() -> Result<(), Box<dyn std::error::Error>> {
    // Use the bundled protoc binary — no system protoc installation required.
    let protoc = protoc_bin_vendored::protoc_bin_path()?;
    std::env::set_var("PROTOC", protoc);

    tonic_build::compile_protos("proto/openmacro.v1.proto")?;
    Ok(())
}
