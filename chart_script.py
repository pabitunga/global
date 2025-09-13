import plotly.graph_objects as go
import pandas as pd

# Data for color schemes
data = [
    {
        "scheme": "Current (Violet)",
        "primary": "#7c3aed",
        "secondary": "#f6f7fb", 
        "accent": "#6d28d9",
        "background": "#ffffff",
        "text": "#0f172a"
    },
    {
        "scheme": "Modern Professional Blue",
        "primary": "#2563eb",
        "secondary": "#f1f5f9",
        "accent": "#1d4ed8", 
        "background": "#ffffff",
        "text": "#1e293b"
    },
    {
        "scheme": "Warm Modern",
        "primary": "#ea580c",
        "secondary": "#fef7ed",
        "accent": "#dc2626",
        "background": "#fffbf5", 
        "text": "#292524"
    },
    {
        "scheme": "Contemporary Tech",
        "primary": "#059669",
        "secondary": "#f0fdf4",
        "accent": "#047857",
        "background": "#fafaf9",
        "text": "#18181b"
    }
]

# Convert to DataFrame for easier manipulation
df = pd.DataFrame(data)

# Prepare data for heatmap
color_types = ['Primary', 'Secondary', 'Accent', 'Background', 'Text']
scheme_names = [
    'Current Violet',
    'Prof Blue', 
    'Warm Modern',
    'Contemp Tech'
]

# Create matrices for colors and text
colors_matrix = []
text_matrix = []

for i, row in df.iterrows():
    color_row = [row['primary'], row['secondary'], row['accent'], row['background'], row['text']]
    text_row = [row['primary'], row['secondary'], row['accent'], row['background'], row['text']]
    colors_matrix.append(color_row)
    text_matrix.append(text_row)

# Create the heatmap
fig = go.Figure()

# Add rectangles for each color swatch
for i, scheme in enumerate(scheme_names):
    for j, color_type in enumerate(color_types):
        color = colors_matrix[i][j]
        
        # Determine text color based on background brightness
        # Simple heuristic: use white text on dark backgrounds, black on light
        hex_color = color.replace('#', '')
        r, g, b = int(hex_color[0:2], 16), int(hex_color[2:4], 16), int(hex_color[4:6], 16)
        brightness = (r * 0.299 + g * 0.587 + b * 0.114)
        text_color = 'white' if brightness < 128 else 'black'
        
        fig.add_trace(go.Scatter(
            x=[j],
            y=[i],
            mode='markers+text',
            marker=dict(
                size=100,
                color=color,
                symbol='square',
                line=dict(width=1, color='gray')
            ),
            text=color,
            textfont=dict(color=text_color, size=10),
            textposition='middle center',
            showlegend=False,
            hovertemplate=f'<b>{scheme}</b><br>{color_type}: {color}<extra></extra>'
        ))

# Update layout
fig.update_layout(
    title='Color Palette Comparison',
    xaxis=dict(
        tickvals=list(range(len(color_types))),
        ticktext=color_types,
        title='Color Type'
    ),
    yaxis=dict(
        tickvals=list(range(len(scheme_names))),
        ticktext=scheme_names,
        title='Color Scheme'
    ),
    plot_bgcolor='white',
    paper_bgcolor='white'
)

# Update axes to remove grid and ticks
fig.update_xaxes(showgrid=False, zeroline=False)
fig.update_yaxes(showgrid=False, zeroline=False)

# Save the chart
fig.write_image('color_palette_comparison.png', width=800, height=600, scale=2)