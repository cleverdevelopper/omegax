import React, { createContext, useContext, useState } from 'react';

export interface SavedTicket {
  ticketNumber: string;
  tripId: string;
  companyName: string;
  origin: string;
  destination: string;
  passengers: string;
  departureDate: string;
  departureTime: string;
  arrivalTime: string;
  durationLabel: string;
  stopsLabel: string;
  seat: string;
  passengerName: string;
  idType: string;
  idNumber: string;
  passengerPhone: string;
  emergencyName: string;
  emergencyPhone: string;
  boardingPoint?: string;
  boardingMode?: string;
  paymentMethod: string;
  savedAt: string;
}

interface TicketsContextValue {
  tickets: SavedTicket[];
  saveTicket: (ticket: SavedTicket) => void;
  hasTicket: (ticketNumber: string) => boolean;
}

const TicketsContext = createContext<TicketsContextValue>({
  tickets: [],
  saveTicket: () => {},
  hasTicket: () => false,
});

export function TicketsProvider({ children }: { children: React.ReactNode }) {
  const [tickets, setTickets] = useState<SavedTicket[]>([]);

  const saveTicket = (ticket: SavedTicket) => {
    setTickets((prev) => {
      if (prev.some((t) => t.ticketNumber === ticket.ticketNumber)) {
        return prev;
      }
      return [ticket, ...prev];
    });
  };

  const hasTicket = (ticketNumber: string) =>
    tickets.some((t) => t.ticketNumber === ticketNumber);

  return (
    <TicketsContext.Provider value={{ tickets, saveTicket, hasTicket }}>
      {children}
    </TicketsContext.Provider>
  );
}

export function useTickets() {
  return useContext(TicketsContext);
}
