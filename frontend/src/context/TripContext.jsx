import { createContext, useContext, useState, useCallback } from 'react';
import { tripAPI } from '../services/api';

const TripContext = createContext(null);

export const TripProvider = ({ children }) => {
  const [trips, setTrips] = useState([]);
  const [currentTrip, setCurrentTrip] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dashboardStats, setDashboardStats] = useState(null);

  const fetchTrips = useCallback(async (params) => {
    setLoading(true);
    try {
      const data = await tripAPI.getUserTrips(params);
      setTrips(data.trips);
      return data;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchTrip = useCallback(async (id) => {
    setLoading(true);
    try {
      const data = await tripAPI.getTripById(id);
      setCurrentTrip(data.trip);
      return data.trip;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchDashboardStats = useCallback(async () => {
    const data = await tripAPI.getDashboardStats();
    setDashboardStats(data);
    return data;
  }, []);

  const createTrip = async (tripData) => {
    const data = await tripAPI.createTrip(tripData);
    setTrips(prev => [data.trip, ...prev]);
    return data.trip;
  };

  const updateTrip = async (id, updates) => {
    const data = await tripAPI.updateTrip(id, updates);
    setTrips(prev => prev.map(t => t._id === id ? data.trip : t));
    if (currentTrip?._id === id) setCurrentTrip(data.trip);
    return data.trip;
  };

  const deleteTrip = async (id) => {
    await tripAPI.deleteTrip(id);
    setTrips(prev => prev.filter(t => t._id !== id));
    if (currentTrip?._id === id) setCurrentTrip(null);
  };

  return (
    <TripContext.Provider value={{
      trips, currentTrip, loading, dashboardStats,
      fetchTrips, fetchTrip, fetchDashboardStats,
      createTrip, updateTrip, deleteTrip,
      setCurrentTrip,
    }}>
      {children}
    </TripContext.Provider>
  );
};

export const useTrip = () => {
  const ctx = useContext(TripContext);
  if (!ctx) throw new Error('useTrip must be used within TripProvider');
  return ctx;
};
