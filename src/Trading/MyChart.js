import React,{Component} from 'react';
import * as indicators from './indicators';
import Highcharts from 'highcharts/highstock';
import HighchartsReact from 'highcharts-react-official';
//import StockTools from 'highcharts/modules/stock-tools';
import Annotations from 'highcharts/modules/annotations-advanced';
import FullScreen from 'highcharts/modules/full-screen';
import loadStock from 'highcharts/modules/stock'
import Indicators from 'highcharts/indicators/indicators-all';
import Ad from 'highcharts/indicators/accumulation-distribution'
import 'highcharts/css/annotations/popup.css'
import {Form,Row,Col} from 'react-bootstrap';
import Drag from 'highcharts/modules/drag-panes'
import 'highcharts/css/stocktools/gui.css'
import Exporting from 'highcharts/modules/exporting';
import PriceIndicator from 'highcharts/modules/price-indicator'
window.Highcharts=Highcharts
// Initialize exporting module.
//StockTools(Highcharts);
Annotations(Highcharts);
loadStock(Highcharts);
Drag(Highcharts);
FullScreen(Highcharts);
Indicators(Highcharts);
//IndicatorsAll(Highcharts);
Exporting(Highcharts);
PriceIndicator(Highcharts);
Ad(Highcharts)

const groupingUnits =  [
 [
    'minute',
    [1,  5, 10, 15, 30]
], [
    'hour',
    [1,  4,  12]
], [
    'day',
    [1]
], [
    'week',
    [1]
], [
    'month',
    [1, 3, 6]
], [
    'year',
   [1]
]]

const textColor='black'//'#339cff';

export class MyChart extends Component{
    constructor(props){
        super(props) 
        this.state={channels:[],series_ids:[]}
        this.internalChart=null;//React.createRef();  
        //this.onSelectChange=this.onSelectChange.bind(this) 
    }    
    
    componentDidMount() {        
        let chartObj = this.internalChart        
        if(!chartObj)return;        
        chartObj.showLoading();
        setTimeout(() => chartObj.hideLoading(), 200); 
      } 
    
    onSelectChange=(e,id)=>{       
        if(!this.internalChart)return;      

        // remove previous oscillators/overlays
        var series_ids=this.series_ids||[]     
        series_ids.forEach(channelId=>{var series = this.internalChart.get(channelId);if(series)series.remove(false);})    
        this.series_ids=[]       
        var series = this.internalChart.get(id);      
        if (series) series.remove(false); 

        if(e.target.value==='channels'){
            var channels=indicators.ascending_channel(this.props.serie)                    
            for(var i=0;i<channels.length;i++){
                var c=channels[i]
                if(c&& c.success){ 
                    var intercept=c.max.high-c.beta*c.max.date
                    this.series_ids.push(e.target.value+i+'_bottom')
                    this.internalChart.addSeries({                   
                        yAxis:0,                            
                        id:e.target.value+i+'_bottom', 
                        name:e.target.value,                           
                        color:'black',
                        data:[[c.bottom_first.date,c.bottom_first.low],[c.bottom_third.date,c.forecast]]
                    },false);
                    this.series_ids.push(e.target.value+i+'_top')
                    this.internalChart.addSeries({                   
                        yAxis:0,                            
                        id:e.target.value+i+'_top', 
                        name:e.target.value,                           
                        color:'black',
                        data:[[c.bottom_first.date,c.bottom_first.date*c.beta+intercept],[c.bottom_third.date,c.bottom_third.date*c.beta+intercept]]
                    },false);                      
                }                   
            }             
            this.internalChart.redraw();               
        }
        else{
            this.internalChart.addSeries({
                type: e.target.value,
                linkedTo: 'aapl',
                yAxis:id==='oscillators'?2:0,
                id: id
            });
        }            
    } 

  

    render () { 
       
        
        const options = {   

            scrollbar: {
                barBackgroundColor: ' #d1d1e0',
                barBorderRadius: 7,
                barBorderWidth: 0,
                buttonBackgroundColor: ' #d1d1e0',
                buttonBorderWidth: 0,
                buttonArrowColor: 'black',
                buttonBorderRadius: 7,
                rifleColor: 'black',
                trackBackgroundColor: 'white',
                trackBorderWidth: 1,
                trackBorderColor: 'silver',
                trackBorderRadius: 7
            },

           
        
            navigator:{maskFill:'rgba(204, 230, 255,0.3)',series:{lineColor:textColor}},
        
            chart: {
                styledMode:false,
                zoomType: 'x',
                //marginLeft:'50px',
                //marginRight:'50px'
            },
            credits:
            {
                enabled: false
            },
            exporting:
            {
                enabled: true
            },
            boost:
            {
                enabled: true,
                useGPUTranslations: true,
                seriesThreshold: 5
            },
            rangeSelector: {
                labelStyle:{color:textColor},
                buttonTheme: { // styles for the buttons
                    fill: 'none',
                    stroke: 'none',
                    'stroke-width': 0,
                    r: 8,
                    style: {
                        color: textColor,
                        fontWeight: 'bold'
                    }},
                buttons: [{
                    type: 'hour',
                    count: 1,
                    text: '1h'
                }, {
                    type: 'day',
                    count: 1,
                    text: '1d'
                }, {
                    type: 'month',
                    count: 1,
                    text: '1m'
                }, {
                    type: 'year',
                    count: 1,
                    text: '1y'
                }, {
                    type: 'all',
                    text: 'All'
                }],
                inputEnabled: true, // it supports only days
                style:{color: textColor},
                inputStyle: {
                    color: textColor
                },
                selected: 4 // all
            },
            title: {
                text: this.props.serie['y']?this.props.serie['y'].underlying:'',
                style:{color:textColor,fontSize:'14px',fontWeight:'bold'},
                align: 'left',
                margin: 4
                
            },
            
        
            
        yAxis: [{
            visible:false,
            labels: {
                align: 'right',
                x: -3
            },
            title: {
                text: 'OHLC'
            },
            height: '60%',
            lineWidth: 2,
            resize: {
                enabled: true
            },  
            
        }, {
            visible:false,
            labels: {
                align: 'right',
                x: -3
            },
            title: {
                text: 'Volume'
            },           
            top: '60%',
            height: '20%',
            offset: 0,
            lineWidth: 2,
            color:'black',    
        },{
            top: '80%',
            height: '20%'
        }],
        
        plotOptions: {
            candlestick: {
                color:'#ffaea1', //#DF5353',
                lineColor: 'red',
                upLineColor: '#00864e',//'green', 
                upColor: '#ccf6e4' //'#55BF3B'  
            }
        },
        
        tooltip: {   
            backgroundColor: 'white',
            shape: 'square',
                    headerShape: 'callout',
                    borderWidth: 0,
                    shadow: false,
                positioner: function (width, height, point) {
                    var chart = this.chart,
                        position;
        
                    if (point.isHeader) {
                        position = {
                            x: Math.max(
                                // Left side limit
                                0,
                                Math.min(
                                    point.plotX + chart.plotLeft - width / 2,
                                    // Right side limit
                                    chart.chartWidth - width - chart.marginRight
                                )
                            ),
                            y: point.plotY
                        };
                    } else {
                        position = {
                            x: point.series.chart.plotLeft,
                            y: point.series.yAxis.top - chart.plotTop
                        };
                    }
        
                    return position;
                }
        },
        
        
        
        series: [{
            type: 'candlestick',
            name: 'EUR/GBP',
            id:'aapl',
            data: this.props.serie['y']?this.props.serie['y'].ohlc:[],
            dataGrouping: {
                units: groupingUnits
            }    ,
            tooltip: {
                pointFormat: '<span style="color:{point.color}">●</span>' +
                    '<strong>{point.key}</strong></b>|</b> ' +
                    'O: <span ><strong>{point.open}</strong></span> ' +
                    'H: <span ><strong>{point.high}</strong></span> ' +
                    'L: <span ><strong>{point.low}</strong></span> ' +
                    'C: <span ><strong>{point.close}</strong></span>'
            }
        }, {
            type: 'column',
            name: 'Volume',
            data: this.props.serie['y']?this.props.serie['y'].volume:[],
            yAxis: 1,            
            dataGrouping: {
                units: groupingUnits
            },
            color:textColor,
            tooltip:{valueDecimals:2,valueSuffix:'K' }
        },     
        {
            type: 'scatter',
            id: 'overlays',
            linkedTo: 'aapl',
            yAxis: 0
        }, {
            type: 'aroonoscillator',
            yAxis: 2,
            id:'oscillators',
            linkedTo: 'aapl'
        }, 
       {
            type: 'flags',
            data:  this.props.trades?this.props.trades.map(t=>{return{fillColor:Highcharts.getOptions().colors[t.trade_id]/*t.event.type==='entry signal'?'green':'red'*/,labelrank:t.trade_id,x:t.date,title:t.trade_id,text:'Trade #'+t.trade_id+' ('+t.qty+' @ '+t.price.toFixed(2)+'): '+t.event.reason}}):[],
            onSeries: 'dataseries',
            shape: 'squarepin',
            width: 16,
            yAxis:0,
            color: Highcharts.getOptions().colors[1], 
            fillColor: 'green',//Highcharts.getOptions().colors[0],
            onSeries: 'aapl',
            width: 16,
            style: { 
                color: 'white'
            },
            cursor:'pointer',
            states: {
                hover: {
                    fillColor: '#395C84' // darker
                }
            }
            
        },       
        
       
        ]    
    
    };

          
    return (
        <div>
        <Row className="my-3">
            
             <Col xs={4}>
      <Form.Control defaultValue='scatter' size="sm" as="select" id="overlays" onChange={e=>this.onSelectChange(e,'overlays')}>
        <option value="scatter">None</option>
        <option value="channels">Ascending Channels</option>
        <option value="abands">Acceleration Bands</option>
        <option value="bb">Bollinger Bands</option>
        <option value="dema">DEMA (Double Exponential Moving Average)</option>
        <option value="ema">EMA (Exponential Moving Average)</option>
        <option value="ikh">Ichimoku Kinko Hyo</option>
        <option value="keltnerchannels">Keltner Channels</option>
        <option value="linearRegression">Linear Regression</option>
        <option value="pivotpoints">Pivot Points</option>
        <option value="pc" >Price Channel</option>
        <option value="priceenvelopes">Price Envelopes</option>
        <option value="psar">PSAR (Parabolic SAR)</option>
        <option value="sma">SMA (Simple Moving Average)</option>
        <option value="supertrend">Super Trend</option>
        <option value="tema">TEMA (Triple Exponential Moving Average)</option>
        {/*<option value="vbp">VbP (Volume by Price)</option>
        <option value="vwap">WMA (Weighted Moving Average)</option>*/}
        <option value="wma">VWAP (Volume Weighted Average Price)</option>
        <option value="zigzag">Zig Zag</option>
        </Form.Control>     
        </Col>
        <Col xs={4}>
      <Form.Control defaultValue='aroonoscillator' size="sm" as="select" id="oscillators" onChange={e=>this.onSelectChange(e,'oscillators')}>
        <option  value="apo">Absolute price indicator</option>
        {/*<option value="ad">A/D (Accumulation/Distribution)</option>*/}
        <option value="aroon">Aroon</option>
        <option value="aroonoscillator">Aroon oscillator</option>
        <option value="atr">ATR (Average True Range)</option>
        <option value="ao">Awesome oscillator</option>
        <option value="cci">CCI (Commodity Channel Index)</option>
        {/*<option value="chaikin">Chaikin</option>*/}
        <option value="cmf">CMF (Chaikin Money Flow)</option>
        <option value="disparityindex">Disparity Index</option>
        <option value="cmo">CMO (Chande Momentum Oscillator)</option>
        <option value="dmi">DMI (Directional Movement Index)</option>
        <option value="dpo">Detrended price</option>
        <option value="linearRegressionAngle">Linear Regression Angle</option>
        <option value="linearRegressionIntercept">Linear Regression Intercept</option>
        <option value="linearRegressionSlope">Linear Regression Slope</option>
        {/*<option value="klinger">Klinger Oscillator</option>*/}
        <option value="macd" >MACD (Moving Average Convergence Divergence)</option>
        {/*<option value="mfi">MFI (Money Flow Index)</option>*/}
        <option value="momentum">Momentum</option>
        <option value="natr">NATR (Normalized Average True Range)</option>
        {/*<option value="obv">OBV (On-Balance Volume)</option>*/}
        <option value="ppo">Percentage Price oscillator</option>
        <option value="roc">RoC (Rate of Change)</option>
        <option value="rsi">RSI (Relative Strength Index)</option>
        <option value="slowstochastic">Slow Stochastic</option>
        <option value="stochastic">Stochastic</option>
        <option value="trix">TRIX</option>
        <option value="williamsr">Williams %R</option> 
      </Form.Control>     
      </Col>
    </Row>
            <HighchartsReact
            highcharts={Highcharts}
            constructorType={'stockChart'}
            options={options}           
            callback={chart=>{this.internalChart=chart}}
            />
        </div>)
}}