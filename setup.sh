#!/bin/bash

# Data Visualization Discovery Challenge Setup
# Activity 07: Transform API data into beautiful charts

echo "🎯 Setting up Data Visualization Discovery Challenge..."
echo ""

if [ ! -f "index.html" ]; then
    echo "❌ Error: Please run this script from the activity-07-charts directory"
    exit 1
fi

echo "📚 Discovery Challenge Overview:"
echo "   🎯 Create interactive charts and graphs from API data"
echo "   📊 Focus: Data visualization, chart libraries, interactive design"
echo "   🔬 Method: Visualization pattern exploration"
echo ""

echo "🎓 DISCOVERY LEARNING OBJECTIVES:"
echo "   1. Research data visualization best practices"
echo "   2. Explore chart.js and other visualization libraries"
echo "   3. Investigate interactive chart design patterns"
echo "   4. Master data transformation for visualization"
echo "   5. Build responsive, accessible charts"
echo ""

if command -v python3 &> /dev/null; then
    echo "🚀 Starting server at: http://localhost:8000"
    python3 -m http.server 8000
else
    echo "❌ Python not found. Use VS Code Live Server or similar."
fi

echo "✨ Turn data into visual stories! 🎯"