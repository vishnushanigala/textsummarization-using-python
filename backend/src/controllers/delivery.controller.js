const Delivery = require('../models/Delivery');
const Order = require('../models/Order');
const User = require('../models/User');
const fetch = require('node-fetch');

async function optimizeRoute(req, res, next) {
  try {
    const { retailerId, orderIds } = req.body;
    const orders = await Order.find({ _id: { $in: orderIds } });
    if (orders.length === 0) return res.status(400).json({ error: 'No orders' });

    const customers = await User.find({ _id: { $in: orders.map((o) => o.customerId) } });
    const retailer = await User.findById(retailerId);

    const origin = `${retailer.address?.lat},${retailer.address?.lng}`;
    const destinations = customers.map((c) => `${c.address?.lat},${c.address?.lng}`);

    // Simple heuristic: use Google Distance Matrix for pairwise and compute nearest neighbor
    const matrix = await fetchDistanceMatrix([origin, ...destinations]);
    const route = nearestNeighbor(matrix);

    const optimizedRoute = route.slice(1).map((idx, sequence) => ({
      orderId: orders[sequence]?._id,
      customerId: customers[idx - 1]?._id,
      location: {
        lat: customers[idx - 1]?.address?.lat,
        lng: customers[idx - 1]?.address?.lng,
      },
      etaMinutes: 0, // compute below
      sequence: sequence + 1,
    }));

    // Compute total distance and rough ETA
    const totalDistanceKm = sumPath(matrix, route) / 1000;
    const estimatedTimeMinutes = Math.round((totalDistanceKm / 25) * 60); // assume 25 km/h

    const delivery = await Delivery.create({
      retailerId,
      orderIds,
      optimizedRoute,
      totalDistanceKm,
      estimatedTimeMinutes,
      status: 'scheduled',
    });

    await Order.updateMany({ _id: { $in: orderIds } }, { routeId: delivery._id, status: 'accepted' });

    res.json(delivery);
  } catch (e) { next(e); }
}

async function getDelivery(req, res, next) {
  try {
    const delivery = await Delivery.findById(req.params.id);
    if (!delivery) return res.status(404).json({ error: 'Not found' });
    res.json(delivery);
  } catch (e) { next(e); }
}

async function fetchDistanceMatrix(locations) {
  const key = process.env.GOOGLE_MAPS_API_KEY;
  const origins = locations.join('|');
  const destinations = origins;
  const url = `https://maps.googleapis.com/maps/api/distancematrix/json?origins=${encodeURIComponent(origins)}&destinations=${encodeURIComponent(destinations)}&key=${key}`;
  const resp = await fetch(url);
  const data = await resp.json();
  // Returns matrix in meters
  const matrix = data.rows.map((row) => row.elements.map((e) => (e.status === 'OK' ? e.distance.value : Infinity)));
  return matrix;
}

function nearestNeighbor(matrix) {
  const n = matrix.length;
  const visited = Array(n).fill(false);
  const path = [0];
  visited[0] = true;
  for (let step = 1; step < n; step++) {
    const last = path[path.length - 1];
    let best = -1;
    let bestDist = Infinity;
    for (let j = 0; j < n; j++) {
      if (!visited[j] && matrix[last][j] < bestDist) {
        bestDist = matrix[last][j];
        best = j;
      }
    }
    visited[best] = true;
    path.push(best);
  }
  return path;
}

function sumPath(matrix, path) {
  let total = 0;
  for (let i = 0; i < path.length - 1; i++) {
    total += matrix[path[i]][path[i + 1]];
  }
  return total;
}

module.exports = { optimizeRoute, getDelivery };
