export interface IActionTracking {
  _id: string;
  trackingObjectId: string;
  targetId: string;
  description: string;
  type: string;
  actionUrl: string;
  previousUrl: string;
  createdAt: Date;
  updatedAt: Date;
}
