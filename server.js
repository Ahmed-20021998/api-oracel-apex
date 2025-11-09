const express = require('express');
const cors = require('cors'); 


const app = express();
const PORT = process.env.PORT || 3000;

// Base URL for the Oracle APEX API
const BASE_URL = 'https://oracleapex.com/ords/oracleac/equipment-api';

app.use(cors());

// Dictionaries to store fetched data
const dataStore = {
  topHighestCost: null,
  topLowestTenCost: null,
  totalCostCountBranch: null,
  monthEquipMovement: {},
  highestBranchCost: null,
  chartCostsOnMonth: {}
};

// Middleware
app.use(express.json());

// Function to fetch and store top highest cost equipment
async function fetchTopHighestCost() {
  try {
    const response = await fetch(`${BASE_URL}/top-heightest-cost-equp`);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const data = await response.json();
    dataStore.topHighestCost = data;
    console.log('✓ Fetched top highest cost equipment');
    return data;
  } catch (error) {
    console.error('Error fetching top highest cost:', error.message);
    throw error;
  }
}

// Function to fetch and store top lowest ten cost equipment
async function fetchTopLowestTenCost() {
  try {
    const response = await fetch(`${BASE_URL}/top_lowest_ten_cost_equip`);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const data = await response.json();
    dataStore.topLowestTenCost = data;
    console.log('✓ Fetched top lowest ten cost equipment');
    return data;
  } catch (error) {
    console.error('Error fetching top lowest ten cost:', error.message);
    throw error;
  }
}

// Function to fetch and store total cost, count and branch for each equipment
async function fetchTotalCostCountBranch() {
  try {
    const response = await fetch(`${BASE_URL}/total_cost_and_count_and_branch_each_equip`);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const data = await response.json();
    dataStore.totalCostCountBranch = data;
    console.log('✓ Fetched total cost, count and branch data');
    return data;
  } catch (error) {
    console.error('Error fetching total cost count branch:', error.message);
    throw error;
  }
}

// Function to fetch and store month equipment movement
async function fetchMonthEquipMovement(year, fromMonth, toMonth) {
  try {
    const response = await fetch(`${BASE_URL}/month_equip_movement_total_cost/${year}/${fromMonth}/${toMonth}`);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const data = await response.json();
    const key = `${year}_${fromMonth}_${toMonth}`;
    dataStore.monthEquipMovement[key] = data;
    console.log(`✓ Fetched month equipment movement for ${year} (${fromMonth}-${toMonth})`);
    return data;
  } catch (error) {
    console.error('Error fetching month equipment movement:', error.message);
    throw error;
  }
}

// Function to fetch and store highest branch cost
async function fetchHighestBranchCost() {
  try {
    const response = await fetch(`${BASE_URL}/show-height-branch-cost`);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const data = await response.json();
    dataStore.highestBranchCost = data;
    console.log('✓ Fetched highest branch cost');
    return data;
  } catch (error) {
    console.error('Error fetching highest branch cost:', error.message);
    throw error;
  }
}

// Function to fetch and store chart costs on month
async function fetchChartCostsOnMonth(yearNom, fromMon, toMon) {
  try {
    const url = `${BASE_URL}/chart_costs_on_month/${yearNom}/${fromMon}/${toMon}`;
    console.log(`Fetching from: ${url}`);
    const response = await fetch(url);
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
    }
    const data = await response.json();
    const key = `${yearNom}_${fromMon}_${toMon}`;
    dataStore.chartCostsOnMonth[key] = data;
    console.log(`✓ Fetched chart costs for ${yearNom} (${fromMon}-${toMon})`);
    return data;
  } catch (error) {
    console.error('Error fetching chart costs on month:', error.message);
    throw error;
  }
}

// Initial data fetch on server start
async function initializeData() {
  console.log('Initializing data from Oracle APEX APIs...');
  try {
    await Promise.all([
      fetchTopHighestCost(),
      fetchTopLowestTenCost(),
      fetchTotalCostCountBranch(),
      fetchHighestBranchCost()
    ]);
    console.log('✓ Initial data fetch completed successfully\n');
  } catch (error) {
    console.error('Warning: Some initial data fetch failed');
  }
}

// ENDPOINTS

// Get top highest cost equipment
app.get('/api/top-highest-cost', (req, res) => {
  if (!dataStore.topHighestCost) {
    return res.status(404).json({ error: 'Data not available. Please refresh data first.' });
  }
  res.json(dataStore.topHighestCost);
});

// Get top lowest ten cost equipment
app.get('/api/top-lowest-cost', (req, res) => {
  if (!dataStore.topLowestTenCost) {
    return res.status(404).json({ error: 'Data not available. Please refresh data first.' });
  }
  res.json(dataStore.topLowestTenCost);
});

// Get total cost, count and branch for each equipment
app.get('/api/total-cost-count-branch', (req, res) => {
  if (!dataStore.totalCostCountBranch) {
    return res.status(404).json({ error: 'Data not available. Please refresh data first.' });
  }
  res.json(dataStore.totalCostCountBranch);
});

// Get month equipment movement
app.get('/api/month-equipment-movement/:year/:fromMonth/:toMonth', async (req, res) => {
  const { year, fromMonth, toMonth } = req.params;
  const key = `${year}_${fromMonth}_${toMonth}`;
  
  if (!dataStore.monthEquipMovement[key]) {
    try {
      const data = await fetchMonthEquipMovement(year, fromMonth, toMonth);
      return res.json(data);
    } catch (error) {
      console.error('Month equipment movement endpoint error:', error);
      return res.status(500).json({ 
        error: 'Failed to fetch data from Oracle APEX API',
        details: error.message,
        url: `${BASE_URL}/month_equip_movement_total_cost/${year}/${fromMonth}/${toMonth}`
      });
    }
  }
  
  res.json(dataStore.monthEquipMovement[key]);
});

// Get highest branch cost
app.get('/api/highest-branch-cost', (req, res) => {
  if (!dataStore.highestBranchCost) {
    return res.status(404).json({ error: 'Data not available. Please refresh data first.' });
  }
  res.json(dataStore.highestBranchCost);
});

// Get chart costs on month
app.get('/api/chart-costs/:year/:fromMonth/:toMonth', async (req, res) => {
  const { year, fromMonth, toMonth } = req.params;
  const key = `${year}_${fromMonth}_${toMonth}`;
  
  if (!dataStore.chartCostsOnMonth[key]) {
    try {
      const data = await fetchChartCostsOnMonth(year, fromMonth, toMonth);
      return res.json(data);
    } catch (error) {
      console.error('Chart costs endpoint error:', error);
      return res.status(500).json({ 
        error: 'Failed to fetch data from Oracle APEX API',
        details: error.message,
        url: `${BASE_URL}/chart_costs_on_month/${year}/${fromMonth}/${toMonth}`
      });
    }
  }
  
  res.json(dataStore.chartCostsOnMonth[key]);
});

// Refresh all static data
app.post('/api/refresh-data', async (req, res) => {
  try {
    await initializeData();
    res.json({ message: 'Data refreshed successfully', timestamp: new Date() });
  } catch (error) {
    res.status(500).json({ error: 'Failed to refresh data' });
  }
});

// Get all cached data
app.get('/api/cache-status', (req, res) => {
  res.json({
    topHighestCost: !!dataStore.topHighestCost,
    topLowestTenCost: !!dataStore.topLowestTenCost,
    totalCostCountBranch: !!dataStore.totalCostCountBranch,
    highestBranchCost: !!dataStore.highestBranchCost,
    monthEquipMovementEntries: Object.keys(dataStore.monthEquipMovement).length,
    chartCostsOnMonthEntries: Object.keys(dataStore.chartCostsOnMonth).length
  });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

// Start server
app.listen(PORT, async () => {
  console.log(`\n🚀 Equipment API Server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`📦 Cache status: http://localhost:${PORT}/api/cache-status\n`);
  
  await initializeData();
});

module.exports = app;

















// const express = require('express');
// const cors = require('cors');
// const axios = require('axios');

// const app = express();
// const PORT = process.env.PORT || 3000;

// // Base URL for the Oracle APEX API
// const BASE_URL = 'https://oracleapex.com/ords/oracleac/equipment-api';

// app.use(cors());

// // Dictionaries to store fetched data
// const dataStore = {
//   topHighestCost: null,
//   topLowestTenCost: null,
//   totalCostCountBranch: null,
//   monthEquipMovement: {},
//   highestBranchCost: null,
//   chartCostsOnMonth: {}
// };

// // Middleware
// app.use(express.json());

// // Function to fetch and store top highest cost equipment
// async function fetchTopHighestCost() {
//   try {
//     const response = await axios.get(`${BASE_URL}/top-heightest-cost-equp`);
//     dataStore.topHighestCost = response.data;
//     console.log('✓ Fetched top highest cost equipment');
//     return response.data;
//   } catch (error) {
//     console.error('Error fetching top highest cost:', error.message);
//     throw error;
//   }
// }

// // Function to fetch and store top lowest ten cost equipment
// async function fetchTopLowestTenCost() {
//   try {
//     const response = await axios.get(`${BASE_URL}/top_lowest_ten_cost_equip`);
//     dataStore.topLowestTenCost = response.data;
//     console.log('✓ Fetched top lowest ten cost equipment');
//     return response.data;
//   } catch (error) {
//     console.error('Error fetching top lowest ten cost:', error.message);
//     throw error;
//   }
// }

// // Function to fetch and store total cost, count and branch for each equipment
// async function fetchTotalCostCountBranch() {
//   try {
//     const response = await axios.get(`${BASE_URL}/total_cost_and_count_and_branch_each_equip`);
//     dataStore.totalCostCountBranch = response.data;
//     console.log('✓ Fetched total cost, count and branch data');
//     return response.data;
//   } catch (error) {
//     console.error('Error fetching total cost count branch:', error.message);
//     throw error;
//   }
// }

// // Function to fetch and store month equipment movement
// async function fetchMonthEquipMovement(year, fromMonth, toMonth) {
//   try {
//     const response = await axios.get(`${BASE_URL}/month_equip_movement_total_cost/${year}/${fromMonth}/${toMonth}`);
//     const key = `${year}_${fromMonth}_${toMonth}`;
//     dataStore.monthEquipMovement[key] = response.data;
//     console.log(`✓ Fetched month equipment movement for ${year} (${fromMonth}-${toMonth})`);
//     return response.data;
//   } catch (error) {
//     console.error('Error fetching month equipment movement:', error.message);
//     throw error;
//   }
// }

// // Function to fetch and store highest branch cost
// async function fetchHighestBranchCost() {
//   try {
//     const response = await axios.get(`${BASE_URL}/show-height-branch-cost`);
//     dataStore.highestBranchCost = response.data;
//     console.log('✓ Fetched highest branch cost');
//     return response.data;
//   } catch (error) {
//     console.error('Error fetching highest branch cost:', error.message);
//     throw error;
//   }
// }

// // Function to fetch and store chart costs on month
// async function fetchChartCostsOnMonth(yearNom, fromMon, toMon) {
//   try {
//     const url = `${BASE_URL}/chart_costs_on_month/${yearNom}/${fromMon}/${toMon}`;
//     console.log(`Fetching from: ${url}`);
//     const response = await axios.get(url);
//     const key = `${yearNom}_${fromMon}_${toMon}`;
//     dataStore.chartCostsOnMonth[key] = response.data;
//     console.log(`✓ Fetched chart costs for ${yearNom} (${fromMon}-${toMon})`);
//     return response.data;
//   } catch (error) {
//     console.error('Error fetching chart costs on month:', error.message);
//     throw error;
//   }
// }

// // Initial data fetch on server start
// async function initializeData() {
//   console.log('Initializing data from Oracle APEX APIs...');
//   try {
//     await Promise.all([
//       fetchTopHighestCost(),
//       fetchTopLowestTenCost(),
//       fetchTotalCostCountBranch(),
//       fetchHighestBranchCost()
//     ]);
//     console.log('✓ Initial data fetch completed successfully\n');
//   } catch (error) {
//     console.error('Warning: Some initial data fetch failed');
//   }
// }

// // ENDPOINTS

// // Get top highest cost equipment
// app.get('/api/top-highest-cost', (req, res) => {
//   if (!dataStore.topHighestCost) {
//     return res.status(404).json({ error: 'Data not available. Please refresh data first.' });
//   }
//   res.json(dataStore.topHighestCost);
// });

// // Get top lowest ten cost equipment
// app.get('/api/top-lowest-cost', (req, res) => {
//   if (!dataStore.topLowestTenCost) {
//     return res.status(404).json({ error: 'Data not available. Please refresh data first.' });
//   }
//   res.json(dataStore.topLowestTenCost);
// });

// // Get total cost, count and branch for each equipment
// app.get('/api/total-cost-count-branch', (req, res) => {
//   if (!dataStore.totalCostCountBranch) {
//     return res.status(404).json({ error: 'Data not available. Please refresh data first.' });
//   }
//   res.json(dataStore.totalCostCountBranch);
// });

// // Get month equipment movement
// app.get('/api/month-equipment-movement/:year/:fromMonth/:toMonth', async (req, res) => {
//   const { year, fromMonth, toMonth } = req.params;
//   const key = `${year}_${fromMonth}_${toMonth}`;
  
//   if (!dataStore.monthEquipMovement[key]) {
//     try {
//       const data = await fetchMonthEquipMovement(year, fromMonth, toMonth);
//       return res.json(data);
//     } catch (error) {
//       console.error('Month equipment movement endpoint error:', error);
//       return res.status(500).json({ 
//         error: 'Failed to fetch data from Oracle APEX API',
//         details: error.message,
//         url: `${BASE_URL}/month_equip_movement_total_cost/${year}/${fromMonth}/${toMonth}`
//       });
//     }
//   }
  
//   res.json(dataStore.monthEquipMovement[key]);
// });

// // Get highest branch cost
// app.get('/api/highest-branch-cost', (req, res) => {
//   if (!dataStore.highestBranchCost) {
//     return res.status(404).json({ error: 'Data not available. Please refresh data first.' });
//   }
//   res.json(dataStore.highestBranchCost);
// });

// // Get chart costs on month
// app.get('/api/chart-costs/:year/:fromMonth/:toMonth', async (req, res) => {
//   const { year, fromMonth, toMonth } = req.params;
//   const key = `${year}_${fromMonth}_${toMonth}`;
  
//   if (!dataStore.chartCostsOnMonth[key]) {
//     try {
//       const data = await fetchChartCostsOnMonth(year, fromMonth, toMonth);
//       return res.json(data);
//     } catch (error) {
//       console.error('Chart costs endpoint error:', error);
//       return res.status(500).json({ 
//         error: 'Failed to fetch data from Oracle APEX API',
//         details: error.message,
//         url: `${BASE_URL}/chart_costs_on_month/${year}/${fromMonth}/${toMonth}`
//       });
//     }
//   }
  
//   res.json(dataStore.chartCostsOnMonth[key]);
// });

// // Refresh all static data
// app.post('/api/refresh-data', async (req, res) => {
//   try {
//     await initializeData();
//     res.json({ message: 'Data refreshed successfully', timestamp: new Date() });
//   } catch (error) {
//     res.status(500).json({ error: 'Failed to refresh data' });
//   }
// });

// // Get all cached data
// app.get('/api/cache-status', (req, res) => {
//   res.json({
//     topHighestCost: !!dataStore.topHighestCost,
//     topLowestTenCost: !!dataStore.topLowestTenCost,
//     totalCostCountBranch: !!dataStore.totalCostCountBranch,
//     highestBranchCost: !!dataStore.highestBranchCost,
//     monthEquipMovementEntries: Object.keys(dataStore.monthEquipMovement).length,
//     chartCostsOnMonthEntries: Object.keys(dataStore.chartCostsOnMonth).length
//   });
// });

// // Health check endpoint
// app.get('/health', (req, res) => {
//   res.json({ status: 'ok', timestamp: new Date() });
// });

// // Start server
// app.listen(PORT, async () => {
//   console.log(`\n🚀 Equipment API Server running on port ${PORT}`);
//   console.log(`📊 Health check: http://localhost:${PORT}/health`);
//   console.log(`📦 Cache status: http://localhost:${PORT}/api/cache-status\n`);
  
//   await initializeData();
// });

// module.exports = app;