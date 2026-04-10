import { spawn } from 'child_process';
import * as readline from 'readline';

console.log("==========================================");
console.log("🤖 AUTOMATED HUMAN-IN-THE-LOOP SIMULATOR 🤖");
console.log("==========================================");
console.log("This script will automatically answer 'y' to any approval gates.");

const child = spawn('node', ['./node_modules/.bin/ts-node', 'test_hitl.ts'], {
    stdio: ['pipe', 'pipe', 'pipe']
});

child.stdout.on('data', (data) => {
    const output = data.toString();
    process.stdout.write(output);
    
    // Check if the output contains the approval prompt
    if (output.includes("Do you approve? Enter 'y' to proceed, or type your feedback/rejection reason to iterate:")) {
        console.log("\n[SIMULATOR] Detected approval gate. Automatically answering 'y'...\n");
        child.stdin.write('y\n');
    }
});

child.stderr.on('data', (data) => {
    process.stderr.write(data.toString());
});

child.on('close', (code) => {
    console.log(`\n[SIMULATOR] Process exited with code ${code}`);
});