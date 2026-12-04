export interface Trip {
  id: string;
  name: string;
  destination: string;
  startDate: string;
  endDate: string;
  description: string;
  createdAt: string;
}
export interface TravelDocument {
  id: string;
  tripId: string;
  fileName: string;
  dataUrl: string;
  category: string;
  title: string;
  confirmationCode: string;
  dateTime: string;
  origin: string;
  destination: string;
  terminal: string;
  status: 'Pending review' | 'Saved';
}