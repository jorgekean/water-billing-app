import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { db } from './db';
import { useLiveQuery } from 'dexie-react-hooks';

function App() {
  const [isSyncing, setIsSyncing] = useState(false);

  // Automatically re-render when the local database changes
  const pendingReadings = useLiveQuery(
    () => db.readings.where('syncStatus').equals('PENDING').toArray()
  );

  const handleSimulateReading = async () => {
    await db.readings.add({
      id: uuidv4(),
      subscriberId: "test-subscriber-001",
      currentReading: Math.floor(Math.random() * 50) + 10,
      syncStatus: 'PENDING',
      readAt: new Date().toISOString(),
    });
  };

  const handleSyncToServer = async () => {
    if (!pendingReadings || pendingReadings.length === 0) return;
    setIsSyncing(true);

    try {
      const response = await fetch('http://localhost:3001/api/sync/readings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(pendingReadings),
      });

      if (response.ok) {
        // If successful, update the local Dexie records to 'SYNCED'
        const syncedIds = pendingReadings.map(r => r.id);
        await db.readings.bulkUpdate(
          syncedIds.map(id => ({ key: id, changes: { syncStatus: 'SYNCED' } }))
        );
      }
    } catch (error) {
      console.error("Sync failed. Device might be offline.", error);
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="p-8 max-w-md mx-auto">
      <h1 className="text-2xl font-bold mb-4">Field Reader Sandbox</h1>

      <div className="flex gap-4 mb-8">
        <button
          onClick={handleSimulateReading}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          1. Record Offline Reading
        </button>

        <button
          onClick={handleSyncToServer}
          disabled={isSyncing || pendingReadings?.length === 0}
          className="bg-green-600 text-white px-4 py-2 rounded disabled:opacity-50"
        >
          {isSyncing ? 'Syncing...' : '2. Sync to Server'}
        </button>
      </div>

      <div className="bg-gray-100 p-4 rounded">
        <h2 className="font-semibold mb-2">Pending Queue ({pendingReadings?.length || 0})</h2>
        <ul className="text-sm">
          {pendingReadings?.map(r => (
            <li key={r.id} className="border-b py-1">
              Vol: {r.currentReading} cu.m (ID: {r.id.split('-')[0]}...)
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default App;