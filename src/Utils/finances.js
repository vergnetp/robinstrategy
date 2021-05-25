export function get_annualized_excess_return(rate,start_date_unix,end_date_unix,risk_free_rate=0){
    var annualized_rate=annualize(rate,start_date_unix,end_date_unix);
    return annualized_rate-risk_free_rate;
}

export function annualize(rate,start_date_unix,end_date_unix){
    var investment_duration=end_date_unix-start_date_unix;
    var year_duration=1000* 31556926;//(365.24 days, see https://www.epochconverter.com/)
    return rate*year_duration/investment_duration
    return Math.pow(1+rate,year_duration/investment_duration)-1
}

/**
 * NB. does not annualize the rois
 */
export function get_sharpe(rois){
    var roi=get_average(rois)
    
    var volatility=get_volatility(rois)
    console.log('ppp',roi,volatility)
    return roi/volatility
}

export function get_alpha(strategy_roi,beta,market_roi){
    return strategy_roi-beta*market_roi
}

export function get_alpha_from_correl(strategy_roi,correl,strategy_volatility,market_volatility,market_roi){
    var beta=correl*strategy_volatility/market_volatility
    return get_alpha(strategy_roi,beta,market_roi)
}

export function get_volatility(values){
    var avg = get_average(values);    
    var squareDiffs = values.map(function(value){
      var diff = value - avg;
      var sqrDiff = diff * diff;
      return sqrDiff;
    });    
    var avgSquareDiff = get_average(squareDiffs);  
    var stdDev = Math.sqrt(avgSquareDiff);
    return stdDev;
  }
  
  export function get_average(data){
    var sum = data.reduce(function(sum, value){
      return sum + value;
    }, 0);  
    var avg = sum / data.length;    
    return avg;
  }

 export function get_correlation(values,values2){
    var avg = get_average(values);
    var avg2 = get_average(values2);
    var squareDiffs = values.map(function(value,i){
      var diff = values[i] - avg;
      var diff2 = values2[i] - avg2;
      var sqrDiff = diff * diff2;
      return sqrDiff;
    });    
    var avgSquareDiff = get_average(squareDiffs);
    var std=get_volatility(values)
    var std2=get_volatility(values2)
    var stdDev = avgSquareDiff/(std*std2);
    return stdDev;
  }
  
  