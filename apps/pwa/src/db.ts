import Dexie, { type Table } from 'dexie';

export interface LocalReading {
    id: string;             // Generated offline via UUID
    subscriberId: string;   // Hardcoded for this test
    currentReading: number;
    syncStatus: 'PENDING' | 'SYNCED'; // The crucial flag for our queue
    readAt: string;         // ISO String
}

export class WaterDatabase extends Dexie {
    readings!: Table<LocalReading>;

    constructor() {
        super('WaterBillingDB');
        // We index 'id' (Primary Key) and 'syncStatus' (to easily query unsynced records)
        this.version(1).stores({
            readings: 'id, syncStatus'
        });
    }
}

export const db = new WaterDatabase();