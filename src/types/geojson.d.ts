declare module '*.geojson' {
  const value: {
    type: 'LineString';
    coordinates: [number, number][];
  };
  export default value;
}
