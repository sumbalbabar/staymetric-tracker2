import TrackerHost from './TrackerHost.jsx';
import markup from './restaurant-markup.js';
import { mountRestaurant } from './restaurant.js';
import './restaurant.css';
import './smx.css';

export default function RestaurantPage() {
  return <TrackerHost title="StayMetric Restaurant Tracker" scope="sm-restaurant" markup={markup} mount={mountRestaurant} />;
}
