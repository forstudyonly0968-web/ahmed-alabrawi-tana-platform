#!/usr/bin/env node
// Quick test script for Palm Tana Platform

const http = require('http');

const API = 'http://localhost:3333/api';

// Test endpoints
async function testEndpoints() {
    console.log('🧪 Testing Dashboard Data Endpoints...\n');

    const endpoints = [
        { name: 'Products', url: '/products' },
        { name: 'Rentals (Admin)', url: '/admin/all-rentals' },
        { name: 'Purchases (Admin)', url: '/admin/all-purchases' },
        { name: 'Notifications (Admin)', url: '/admin/all-notifications' },
        { name: 'Rents (New)', url: '/rents' },
        { name: 'Purchases (New)', url: '/purchases' },
        { name: 'Rent Requests', url: '/rent-requests' },
        { name: 'Purchase Requests', url: '/purchase-requests' },
    ];

    for (const endpoint of endpoints) {
        try {
            const response = await fetch(API + endpoint.url);
            const data = await response.json();
            const count = Array.isArray(data) ? data.length : 0;
            console.log(`✅ ${endpoint.name.padEnd(25)} | Status: ${response.status} | Count: ${count}`);
        } catch (err) {
            console.log(`❌ ${endpoint.name.padEnd(25)} | Error: ${err.message}`);
        }
    }

    console.log('\n📊 Dashboard Ready!');
}

testEndpoints();
