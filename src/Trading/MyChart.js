import React,{Component} from 'react';
import Highcharts from 'highcharts/highstock';
import HighchartsReact from 'highcharts-react-official';
import StockTools from 'highcharts/modules/stock-tools';
import Annotations from 'highcharts/modules/annotations-advanced';
import FullScreen from 'highcharts/modules/full-screen';
import Indicators from 'highcharts/indicators/indicators-all';
import 'highcharts/css/annotations/popup.css'

import Drag from 'highcharts/modules/drag-panes'
import 'highcharts/css/stocktools/gui.css'
import Exporting from 'highcharts/modules/exporting';
import PriceIndicator from 'highcharts/modules/price-indicator'
// Initialize exporting module.
StockTools(Highcharts);
Annotations(Highcharts);
Drag(Highcharts);
FullScreen(Highcharts);
Indicators(Highcharts);
Exporting(Highcharts);
PriceIndicator(Highcharts);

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
        this.chart=React.createRef();   
    }    
    
    componentDidMount() {
        let chartObj = this.chart.current.chart;
    
        chartObj.showLoading();
        setTimeout(() => chartObj.hideLoading(), 200);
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
                text: 'EUR/GBP',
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
            top: '65%',
            height: '35%',
            offset: 0,
            lineWidth: 2,
            color:'black',    
        }],
        
        plotOptions: {
            candlestick: {
                color:'#DF5353',
                lineColor: 'red',
                upLineColor: 'green', 
                upColor: '#55BF3B'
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
            data: this.props.serie.ohlc,
            dataGrouping: {
                units: groupingUnits
            }    ,
            tooltip: {
                pointFormat: '<span style="color:{point.color}">●</span>' +
                    '<strong>{point.key}</strong></b>|</b> ' +
                    'O: <span style="color:{point.color}"><strong>{point.open}</strong></span> ' +
                    'H: <span style="color:{point.color}"><strong>{point.high}</strong></span> ' +
                    'L: <span style="color:{point.color}"><strong>{point.low}</strong></span> ' +
                    'C: <span style="color:{point.color}"><strong>{point.close}</strong></span>'
            }
        }, {
            type: 'column',
            name: 'Volume',
            data: this.props.serie.volume,
            yAxis: 1,
            dataGrouping: {
                units: groupingUnits
            },
            color:textColor,
            tooltip:{valueDecimals:2,valueSuffix:'K' }
        }]
    
          };

          
    return (
        <div>
            <HighchartsReact
            highcharts={Highcharts}
            constructorType={'stockChart'}
            options={options}           
            ref={this.chart}
            />
        </div>)
}}