use serde::{Deserialize, Serialize};
use std::collections::HashSet;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PlaceholderError {
    pub key: String,
    pub expected_placeholders: Vec<String>,
    pub found_placeholders: Vec<String>,
    pub missing: Vec<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LocaleAuditReport {
    pub base_locale: String,
    pub target_locale: String,
    pub total_base_keys: usize,
    pub target_keys_count: usize,
    pub missing_keys: Vec<String>,
    pub coverage_percent: f64,
    pub placeholder_errors: Vec<PlaceholderError>,
}

pub fn extract_placeholders(text: &str) -> Vec<String> {
    let mut placeholders = Vec::new();
    let chars: Vec<char> = text.chars().collect();
    let len = chars.len();
    let mut i = 0;

    while i < len {
        if chars[i] == '{' {
            let start = i;
            while i < len && chars[i] != '}' {
                i += 1;
            }
            if i < len && chars[i] == '}' {
                let p: String = chars[start..=i].iter().collect();
                placeholders.push(p);
            }
        } else if chars[i] == '%' && i + 1 < len && (chars[i + 1].is_alphabetic() || chars[i + 1] == '@') {
            let p: String = chars[i..=i + 1].iter().collect();
            placeholders.push(p);
            i += 1;
        } else if chars[i] == '$' && i + 1 < len && chars[i + 1].is_alphabetic() {
            let start = i;
            i += 1;
            while i < len && (chars[i].is_alphanumeric() || chars[i] == '_') {
                i += 1;
            }
            let p: String = chars[start..i].iter().collect();
            placeholders.push(p);
            continue;
        }
        i += 1;
    }

    placeholders
}

pub fn lint_placeholders(base_text: &str, target_text: &str, key: &str) -> Option<PlaceholderError> {
    let base_ph = extract_placeholders(base_text);
    let target_ph = extract_placeholders(target_text);

    let target_set: HashSet<_> = target_ph.iter().cloned().collect();
    let missing: Vec<String> = base_ph.iter().filter(|p| !target_set.contains(*p)).cloned().collect();

    if !missing.is_empty() {
        Some(PlaceholderError {
            key: key.to_string(),
            expected_placeholders: base_ph,
            found_placeholders: target_ph,
            missing,
        })
    } else {
        None
    }
}
