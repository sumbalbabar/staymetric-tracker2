import TrackerHost from './TrackerHost.jsx';
import markup from './hotel-markup.js';
import { mountHotel } from './hotel.js';
import './hotel.css';
import './smx.css';

export default function HotelPage() {
  return <TrackerHost title="StayMetric Hotel Tracker" scope="sm-hotel" markup={markup} mount={mountHotel} />;
}
