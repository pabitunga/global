# Let me analyze the current CSS and create an improved version with modern color schemes
# First, let me read the current CSS to understand the structure

current_css = """
:root {
--bg: #ffffff;
--bg-soft: #f6f7fb;
--card: #ffffff;
--text: #0f172a;
--text-muted: #64748b;
--border: #e2e8f0;
/* New, richer primary (violet/indigo) */
--primary: #7c3aed; /* violet-600 */
--primary-700: #6d28d9; /* violet-700 */
--primary-50: #f5f3ff; /* violet-50 */
--success: #16a34a;
--warning: #f59e0b;
--danger: #dc2626;
--shadow-sm: 0 1px 2px rgba(2,6,23,.06);
--shadow-md: 0 10px 30px rgba(2,6,23,.08);
--radius: 14px;
}
"""

print("Current color scheme analysis:")
print("Primary: #7c3aed (violet)")
print("Background: #ffffff (white)")
print("Text: #0f172a (dark slate)")
print("Border: #e2e8f0 (light gray)")

# Let's create 3 modern color schemes based on 2025 trends
modern_schemes = {
    "Contemporary Professional": {
        "primary": "#2563eb",  # Modern blue
        "primary_700": "#1d4ed8",
        "primary_50": "#eff6ff",
        "bg": "#ffffff",
        "bg_soft": "#f8fafc",
        "card": "#ffffff", 
        "text": "#1e293b",
        "text_muted": "#64748b",
        "border": "#e2e8f0",
        "description": "Clean, trustworthy blue - perfect for professional platforms"
    },
    
    "Warm Modern": {
        "primary": "#ea580c",  # Modern orange
        "primary_700": "#dc2626", 
        "primary_50": "#fef7ed",
        "bg": "#fffbf5",
        "bg_soft": "#fef7ed",
        "card": "#ffffff",
        "text": "#292524", 
        "text_muted": "#78716c",
        "border": "#e7e5e4",
        "description": "Warm, inviting colors that create energy and optimism"
    },
    
    "Sophisticated Tech": {
        "primary": "#059669",  # Modern emerald
        "primary_700": "#047857",
        "primary_50": "#f0fdf4", 
        "bg": "#fafaf9",
        "bg_soft": "#f5f5f4",
        "card": "#ffffff",
        "text": "#18181b",
        "text_muted": "#71717a", 
        "border": "#e4e4e7",
        "description": "Sophisticated green with tech-forward feel"
    }
}

for name, colors in modern_schemes.items():
    print(f"\n{name}:")
    for key, value in colors.items():
        if key != "description":
            print(f"  {key}: {value}")
    print(f"  Description: {colors['description']}")