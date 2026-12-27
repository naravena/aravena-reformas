//! Independently compare the release with the public files in the Git index.
use std::{collections::BTreeSet, fs, io, path::Path, process::Command};

fn public(name: &str) -> bool {
    name.ends_with(".html")
        || matches!(
            name,
            "sitemap.xml" | "robots.txt" | "theme.js" | "i18n.js" | "style.css"
        )
        || (name.starts_with("proyectos/") && (name.ends_with(".js") || name.ends_with(".css")))
        || (name.starts_with("assets/") && !name.ends_with(".ttf"))
}

fn verify(dir: &Path, expected: &mut BTreeSet<String>) -> io::Result<u64> {
    let mut bytes = 0;
    for entry in fs::read_dir(dir)? {
        let entry = entry?;
        let path = entry.path();
        let kind = entry.file_type()?;
        if kind.is_dir() {
            bytes += verify(&path, expected)?;
            continue;
        }
        let name = path
            .strip_prefix("dist")
            .unwrap()
            .to_string_lossy()
            .replace('\\', "/");
        if !kind.is_file() || !expected.remove(&name) {
            return Err(io::Error::other(format!("Unexpected output: {name}")));
        }
        let data = fs::read(&path)?;
        if data.is_empty() || data != fs::read(&name)? {
            return Err(io::Error::other(format!("Empty or stale output: {name}")));
        }
        bytes += data.len() as u64;
    }
    Ok(bytes)
}

fn main() -> io::Result<()> {
    let git = Command::new("git").args(["ls-files", "-z"]).output()?;
    if !git.status.success() {
        return Err(io::Error::other("Cannot read Git index"));
    }
    let mut expected: BTreeSet<_> = String::from_utf8_lossy(&git.stdout)
        .split('\0')
        .filter(|name| public(name))
        .map(str::to_owned)
        .collect();
    let count = expected.len();
    let bytes = verify(Path::new("dist"), &mut expected)?;
    if !expected.is_empty() {
        return Err(io::Error::other(format!("Missing files: {expected:?}")));
    }
    println!("Verified {count} files, {bytes} bytes");
    Ok(())
}
