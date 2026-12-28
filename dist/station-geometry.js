// Shared station registration. Fronts and rear facade are anchors, not floor bounding boxes.
const STATION_GEOMETRY = {"source":"local OSM snapshot 2026-11-01; user photographs 2026-12-17","roads":[{"sourceWays":["298000211","15984703","339189252","423594476"],"points":[[594.56,541.4],[601.04,517.92],[605.57,502.41],[607.49,494.89],[609.85,484.28],[618.33,442.22],[654.09,264.4],[654.06,256.44],[653.65,249.13],[652.84,243.35],[652.54,241.25]]},{"sourceWays":["343409955","15984736","423323900","4705808"],"points":[[642.7,237.49],[640.79,242.32],[639.89,244.55],[638.09,250.94],[637.72,252.76],[634.07,270.58],[600.05,438.51],[596.98,452.25],[592.22,466.04],[586.49,479.48],[584.06,485.33],[581.49,491.43]]}],"footbridge":{"sourceWays":["631608243","160630429"],"points":[[562.0,390.2],[574.93,392.7],[578.28,393.36],[602.72,398.41]],"width":3.76,"level":1},"hall":{"origin":[226.33,175.88],"axes":[[0.027125,-0.1356875],[0.13045421175268918,0.025790800855437453]],"upperRear":550.2325439453125,"lowerRear":175.8770751953125,"upperShopFront":746.97,"lowerShopFront":355.84}};
function stationHallMatrix(n){
 const h=STATION_GEOMETRY.hall,[x,y]=h.origin,[[a,b],[c,d]]=h.axes;
 const scale=n===2?(h.lowerShopFront-h.lowerRear)/(h.upperShopFront-h.upperRear):1;
 const offset=n===2?h.lowerRear-scale*h.upperRear:0;
 return [a,b,c*scale,d*scale,537.56-a*x-c*y+c*offset,384.55-b*x-d*y+d*offset];
}
