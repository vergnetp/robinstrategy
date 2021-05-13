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

function cleanDate(s){    
    var year=parseFloat(s.slice(0,4))
    var month=parseFloat(s.slice(4,6))-1
    var day=parseFloat(s.slice(6,8))
    var hour=parseFloat(s.slice(9,11))
    var minutes=parseFloat(s.slice(11,13))
    var seconds=parseFloat(s.slice(13,15))
    var res=new Date(year,month,day,hour,minutes,seconds).getTime();
    return res;
}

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
    data: [[cleanDate('20200101 170200'),0.845930,0.846220,0.845930,0.846210],
        [cleanDate('20200101 170300'),0.846190,0.846190,0.845910,0.845910],
        [cleanDate('20200101 170400'),0.845920,0.845920,0.845910,0.845920]],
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
    data: [[cleanDate('20200101 170200'),0],
    [cleanDate('20200101 170300'),0],
    [cleanDate('20200101 170400'),0]],
    yAxis: 1,
    dataGrouping: {
        units: groupingUnits
    },
    color:textColor,
    tooltip:{valueDecimals:2,valueSuffix:'K' }
}]
  };

export const generateOptions=(t)=>{
    var op=options;
    var olines=t.split('\n');
    var lines=olines;
    var ohlc=[];var volume=[];
    var oldDate=0;
    lines.forEach((l,i)=>{
        if(l&&l!==''){
        var tokens=l.split(';'); 
        var newDate=cleanDate(tokens[0])  
        if(newDate>oldDate){
            oldDate=newDate;
        ohlc.push([
            newDate, // the date
            parseFloat(tokens[1]), // open
            parseFloat(tokens[2]), // high
            parseFloat(tokens[3]), // low
            parseFloat(tokens[4]) // close
        ]);
        volume.push([
            newDate, // the date
            Math.abs(parseFloat(tokens[1])-parseFloat(tokens[4]))*1000//parseFloat(tokens[5]) // the volume
        ]);}
        
    }
    
    })
    op.series[0].data=ohlc;
    op.series[1].data=volume;
    return op;
}

export class MyChart extends Component{
    constructor(props){
        super(props)    
    }    
    
    render () {  
    return (
        <div>
            <HighchartsReact
            highcharts={Highcharts}
            constructorType={'stockChart'}
            options={this.props.options}           
            
            />
        </div>)
}}