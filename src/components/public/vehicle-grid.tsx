import { VehicleCard, type VehicleCardData } from "./vehicle-card";
import ui from "./ui.module.css";

export function VehicleGrid({ vehicles }: { vehicles: VehicleCardData[] }) {
  return (
    <div className={ui.grid}>
      {vehicles.map((vehicle) => <VehicleCard key={vehicle.id} vehicle={vehicle} />)}
    </div>
  );
}
