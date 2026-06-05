const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// Mock Active Directory database (supports dynamic additions)
const mockUsers = [
  { email: 'admin@daikibo.com', username: 'Administrator', role: 'System Admin', password: 'admin123' },
  { email: 'supervisor@daikibo.com', username: 'Supervisor', role: 'Plant Supervisor', password: 'super123' },
  { email: 'engineer@daikibo.com', username: 'Maintenance Engineer', role: 'Field Engineer', password: 'eng123' }
];

// Factory details
const factories = [
  { id: 'tokyo', name: 'Tokyo (Meiyo)', location: 'Japan' },
  { id: 'osaka', name: 'Osaka (Seiko)', location: 'Japan' },
  { id: 'berlin', name: 'Berlin Plant', location: 'Germany' },
  { id: 'shenzhen', name: 'Shenzhen Plant', location: 'China' }
];

// Machine names
const machineTypes = [
  { name: 'CNC Lathe (M1)', code: 'CNC-M1' },
  { name: 'Stamping Press (M2)', code: 'PRSS-M2' },
  { name: 'Robotic Welder (M3)', code: 'WELD-M3' },
  { name: 'Conveyor System (M4)', code: 'CONV-M4' },
  { name: 'Injection Molder (M5)', code: 'MLDR-M5' },
  { name: 'Air Compressor (M6)', code: 'COMP-M6' },
  { name: 'Industrial Chiller (M7)', code: 'CHLR-M7' },
  { name: 'Packaging Machine (M8)', code: 'PCKG-M8' },
  { name: 'Hydraulic Press (M9)', code: 'HYDR-M9' }
];

// Telemetry Alert Thresholds (Adjustable by users)
let thresholds = {
  temperature: { warn: 82, critical: 95 },
  vibration: { warn: 4.2, critical: 6.0 },
  pressure: { warn: 11.0, critical: 13.0 }
};

// Global notifications / operations log feed
let globalEvents = [
  { 
    id: 1, 
    time: new Date().toLocaleTimeString(), 
    factory: 'Tokyo (Meiyo)', 
    machine: 'CNC Lathe (M1)', 
    event: 'Intranet Telemetry Feed started. Monitoring Active.', 
    status: 'Operational' 
  }
];

// Initialize telemetry data
let telemetryData = {};

factories.forEach(factory => {
  telemetryData[factory.id] = {
    info: factory,
    machines: machineTypes.map((type, idx) => {
      const initialStatus = Math.random() > 0.85 ? (Math.random() > 0.5 ? 'Warning' : 'Offline') : 'Operational';
      const initialTemp = Math.floor(Math.random() * 20) + 50; // 50-70C
      const initialVibration = parseFloat((Math.random() * 1.5 + 1.0).toFixed(2)); // 1.0-2.5 mm/s
      const initialPressure = parseFloat((Math.random() * 3 + 5).toFixed(2)); // 5-8 bar
      const initialPower = Math.floor(Math.random() * 20) + 15; // 15-35 kW

      const timestamp = new Date().toLocaleTimeString();
      return {
        id: `${factory.id}_m${idx + 1}`,
        name: type.name,
        code: type.code,
        status: initialStatus,
        telemetry: {
          temperature: initialTemp,
          vibration: initialVibration,
          pressure: initialPressure,
          power: initialPower
        },
        history: [
          { time: timestamp, event: 'Telemetry tracking initialized.', status: 'Operational' },
          { time: timestamp, event: `Initial status set to ${initialStatus}.`, status: initialStatus }
        ]
      };
    })
  };
});

// Periodic simulator loop to update telemetry and generate alerts
setInterval(() => {
  const factoryKeys = Object.keys(telemetryData);
  const randomFactory = factoryKeys[Math.floor(Math.random() * factoryKeys.length)];
  const machines = telemetryData[randomFactory].machines;
  const randomMachine = machines[Math.floor(Math.random() * machines.length)];

  // Change telemetry metrics slightly
  randomMachine.telemetry.temperature = Math.max(30, Math.min(120, randomMachine.telemetry.temperature + (Math.random() > 0.45 ? 3 : -3)));
  randomMachine.telemetry.vibration = parseFloat(Math.max(0.1, Math.min(12, randomMachine.telemetry.vibration + (Math.random() > 0.5 ? 0.4 : -0.4))).toFixed(2));
  randomMachine.telemetry.pressure = parseFloat(Math.max(1, Math.min(18, randomMachine.telemetry.pressure + (Math.random() > 0.5 ? 0.3 : -0.3))).toFixed(2));
  randomMachine.telemetry.power = Math.max(0, Math.min(70, randomMachine.telemetry.power + (Math.random() > 0.5 ? 2 : -2)));

  // Determine status based on telemetry thresholds
  let oldStatus = randomMachine.status;
  
  // Skip auto-simulation updates if the machine is currently in active maintenance (Offline due to dispatch)
  const isUnderMaintenance = randomMachine.history.length > 0 && 
                             randomMachine.history[0].event.includes('Maintenance Dispatched');
  
  if (oldStatus === 'Offline' && isUnderMaintenance) {
    // 10% chance it finishes maintenance automatically
    if (Math.random() > 0.90) {
      randomMachine.status = 'Operational';
      randomMachine.telemetry.temperature = 55;
      randomMachine.telemetry.vibration = 1.2;
      randomMachine.telemetry.pressure = 6.2;
      const time = new Date().toLocaleTimeString();
      const eventMsg = 'Maintenance complete. Systems calibrated and returned to Operational.';
      randomMachine.history.unshift({ time, event: eventMsg, status: 'Operational' });
      
      globalEvents.unshift({
        id: Date.now(),
        time,
        factory: telemetryData[randomFactory].info.name,
        machine: randomMachine.name,
        event: eventMsg,
        status: 'Operational'
      });
      if (globalEvents.length > 50) globalEvents.pop();
    }
    return;
  }

  let newStatus = 'Operational';
  let eventMsg = '';

  if (randomMachine.telemetry.temperature > thresholds.temperature.critical || 
      randomMachine.telemetry.vibration > thresholds.vibration.critical ||
      randomMachine.telemetry.pressure > thresholds.pressure.critical) {
    newStatus = 'Down';
    eventMsg = `Critical threshold exceeded! Temp: ${randomMachine.telemetry.temperature}°C, Vib: ${randomMachine.telemetry.vibration}mm/s, Pres: ${randomMachine.telemetry.pressure}bar.`;
  } else if (randomMachine.telemetry.temperature > thresholds.temperature.warn || 
             randomMachine.telemetry.vibration > thresholds.vibration.warn || 
             randomMachine.telemetry.pressure > thresholds.pressure.warn) {
    newStatus = 'Warning';
    eventMsg = `Warning limit triggered. Sensor check recommended.`;
  } else {
    // Random status transitions
    const rand = Math.random();
    if (rand > 0.97) {
      newStatus = 'Offline';
      eventMsg = 'Machine taken offline for calibration.';
    } else if (oldStatus === 'Down' || oldStatus === 'Offline') {
      newStatus = 'Operational';
      eventMsg = 'System recovered. Auto-restart complete.';
    } else {
      newStatus = oldStatus;
    }
  }

  // Update status and history if changed
  if (oldStatus !== newStatus || eventMsg !== '') {
    randomMachine.status = newStatus;
    const time = new Date().toLocaleTimeString();
    
    if (!eventMsg) {
      eventMsg = `System checks adjusted. Status: ${newStatus}.`;
    }

    randomMachine.history.unshift({ time, event: eventMsg, status: newStatus });

    // Keep history clean
    if (randomMachine.history.length > 8) {
      randomMachine.history.pop();
    }

    // Add to global operations logs feed
    globalEvents.unshift({
      id: Date.now(),
      time,
      factory: telemetryData[randomFactory].info.name,
      machine: randomMachine.name,
      event: eventMsg,
      status: newStatus
    });

    if (globalEvents.length > 50) {
      globalEvents.pop();
    }
  }
}, 3000);

// API Endpoints

// AD/LDAP Login Sync
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'All fields are required.' });
  }

  const user = mockUsers.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
  
  if (user) {
    return res.json({
      success: true,
      message: 'Active Directory SSO Authenticated.',
      user: {
        username: user.username,
        email: user.email,
        role: user.role
      }
    });
  } else {
    return res.status(401).json({
      success: false,
      message: 'Authentication failed. Please verify your Active Directory credentials.'
    });
  }
});

// AD Signup Sync (Register new corporate account)
app.post('/api/auth/signup', (req, res) => {
  const { email, password, username, role } = req.body;

  if (!email || !password || !username || !role) {
    return res.status(400).json({ success: false, message: 'All fields are required.' });
  }

  // Verify email does not exist
  const exists = mockUsers.some(u => u.email.toLowerCase() === email.toLowerCase());
  if (exists) {
    return res.status(400).json({ success: false, message: 'This corporate email is already registered.' });
  }

  // Register
  const newUser = { email, password, username, role };
  mockUsers.push(newUser);

  res.json({
    success: true,
    message: 'User registered in Active Directory database. You can now login.'
  });
});

// AD Credentials Recovery lookup
app.post('/api/auth/forgot', (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ success: false, message: 'Corporate email address is required.' });
  }

  const userExists = mockUsers.some(u => u.email.toLowerCase() === email.toLowerCase());

  if (userExists) {
    return res.json({
      success: true,
      message: 'Reset instructions have been sent via Daikibo Intranet Mail Service. Please check your internal inbox.'
    });
  } else {
    return res.status(404).json({
      success: false,
      message: 'Corporate email address not found in Active Directory registries.'
    });
  }
});

// Telemetry state endpoint
app.get('/api/telemetry', (req, res) => {
  res.json({
    success: true,
    timestamp: new Date().toLocaleTimeString(),
    data: telemetryData
  });
});

// Get alert thresholds
app.get('/api/telemetry/thresholds', (req, res) => {
  res.json({
    success: true,
    thresholds
  });
});

// Update alert thresholds
app.post('/api/telemetry/thresholds', (req, res) => {
  const { temperature, vibration, pressure } = req.body;

  if (temperature) {
    thresholds.temperature.warn = parseFloat(temperature.warn);
    thresholds.temperature.critical = parseFloat(temperature.critical);
  }
  if (vibration) {
    thresholds.vibration.warn = parseFloat(vibration.warn);
    thresholds.vibration.critical = parseFloat(vibration.critical);
  }
  if (pressure) {
    thresholds.pressure.warn = parseFloat(pressure.warn);
    thresholds.pressure.critical = parseFloat(pressure.critical);
  }

  res.json({
    success: true,
    message: 'Global alert thresholds modified successfully.',
    thresholds
  });
});

// Maintenance dispatch control
app.post('/api/telemetry/dispatch', (req, res) => {
  const { machineId, technician, note } = req.body;

  if (!machineId || !technician || !note) {
    return res.status(400).json({ success: false, message: 'Missing dispatch assignment details.' });
  }

  let targetMachine = null;
  let factoryName = '';

  Object.values(telemetryData).forEach(factory => {
    const m = factory.machines.find(mac => mac.id === machineId);
    if (m) {
      targetMachine = m;
      factoryName = factory.info.name;
    }
  });

  if (targetMachine) {
    const time = new Date().toLocaleTimeString();
    const eventMsg = `Maintenance Dispatched: Technician ${technician} assigned. Reason: ${note}`;
    
    // Set status to Offline
    targetMachine.status = 'Offline';
    targetMachine.history.unshift({ time, event: eventMsg, status: 'Offline' });

    // Global events list
    globalEvents.unshift({
      id: Date.now(),
      time,
      factory: factoryName,
      machine: targetMachine.name,
      event: eventMsg,
      status: 'Offline'
    });

    if (globalEvents.length > 50) globalEvents.pop();

    res.json({
      success: true,
      message: 'Maintenance team dispatched successfully.',
      machine: targetMachine
    });
  } else {
    res.status(404).json({ success: false, message: 'Machine ID not found in database.' });
  }
});

// Get global events scrolling feed log
app.get('/api/telemetry/events', (req, res) => {
  res.json({
    success: true,
    events: globalEvents
  });
});

app.listen(PORT, () => {
  console.log(`Daikibo Dashboard backend running on http://localhost:${PORT}`);
});
