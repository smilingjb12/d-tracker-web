import { useEffect, useState } from "react";
import { GeocodeXYZProvider } from "@/lib/geocoding/geocode-xyz-provider";
import type { GeocodingProvider } from "@/lib/geocoding/types";

const defaultProvider = new GeocodeXYZProvider();

type Props = {
  latitude: number;
  longitude: number;
  geocodingProvider?: GeocodingProvider;
};

export function GeocodedLocation({
  latitude,
  longitude,
  geocodingProvider = defaultProvider,
}: Props) {
  const [address, setAddress] = useState<string>();
  useEffect(() => {
    let current = true;
    geocodingProvider
      .reverseGeocode({ latitude, longitude })
      .then((result) => {
        if (current) setAddress(result.formattedAddress);
      })
      .catch(() => {
        if (current) setAddress("N/A");
      });
    return () => {
      current = false;
    };
  }, [latitude, longitude, geocodingProvider]);
  if (!address || address === "N/A") return null;
  return <p>{address}</p>;
}
