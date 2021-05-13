// always make sure same number of points
// if not, keep common ones only (based on date)

var serie={    
    'y':{underlying:'EUR/USD',values:[{date:12333,open:0.8,high:1,low:0.7,close:0.9}]},
    'avg':{underlying:'EUR/USD',values:[0.8]}
};


var serie={
    // if pairs are cointegrated (assesed of big historical data), enter when rolling zscore of residuals crosses +/- 1, exit when it reaches [-0.2;0.2]
    // if residual>0, short y and long beta x (opposite if res<0). exit: unwind using the same beta
    // possible refinement: only enter if mean reversion speed is "enough" (maybe assessed on big historical data)     
    'residuals':{underlying:'IBM/DELL',values:[{date:12333,open:0.8,high:1,low:0.7,close:0.9}]},    
    'y':{underlying:'IBM',values:[{date:12333,open:100.8,high:100,low:100.7,close:100.9}]},
    'x':{underlying:'DELL',values:[{date:12333,open:100,high:100,low:100,close:100}]},
    'rolling_zscore':{underlying:'IBM/DELL',values:[null]},
    'rolling_beta':{underlying:'IBM/DELL',values:[null]},
};