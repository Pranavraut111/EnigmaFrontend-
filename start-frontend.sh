#!/bin/bash

# Quick Start Script for Data Pipeline Frontend
# Run this from the VCETSKELETON root directory

set -e

echo "🚀 Starting Data Pipeline Frontend Testing Dashboard"
echo "=================================================="

# Check if we're in the right directory
if [ ! -d "frontend" ]; then
    echo "❌ Error: frontend directory not found"
    echo "   Please run this script from the VCETSKELETON root directory"
    exit 1
fi

# Navigate to frontend directory
cd frontend

# Check if dependencies are installed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Check if backend is running
echo "🔍 Checking backend connection..."
if curl -s http://localhost:5000/health > /dev/null 2>&1; then
    echo "✅ Backend is running at http://localhost:5000"
else
    echo "⚠️  Backend not detected. Starting backend first..."
    
    # Try to start backend in background
    cd ..
    if [ -f "run.py" ]; then
        echo "🔧 Starting Flask backend..."
        python run.py &
        BACKEND_PID=$!
        echo "Backend started with PID: $BACKEND_PID"
        
        # Wait for backend to start
        sleep 5
        
        # Check if backend is now running
        if curl -s http://localhost:5000/health > /dev/null 2>&1; then
            echo "✅ Backend started successfully"
        else
            echo "❌ Failed to start backend automatically"
            echo "   Please start the backend manually with: python run.py"
            kill $BACKEND_PID 2>/dev/null || true
            exit 1
        fi
    else
        echo "❌ Backend run.py not found"
        echo "   Please start the backend manually from the root directory:"
        echo "   python run.py"
        exit 1
    fi
    
    cd frontend
fi

echo ""
echo "🎉 Starting frontend development server..."
echo "📱 Frontend will be available at: http://localhost:3000"
echo "🔧 Backend API available at: http://localhost:5000"
echo ""
echo "Press Ctrl+C to stop both servers"
echo ""

# Start the frontend development server
npm run dev
