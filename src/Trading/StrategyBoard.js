import React, { Component } from "react";
import BootstrapTable from 'react-bootstrap-table-next';
import 'bootstrap/dist/css/bootstrap.min.css'
import 'react-bootstrap-table-next/dist/react-bootstrap-table2.min.css';
import {strategies} from './Strategy'
import {getQuotes,getStocks} from '../Market'
import * as utils from '../Utils'
import {Row,Col,Container} from 'react-bootstrap'


  const defaultSorted = [{
    dataField: 'id',
    order: 'asc'
  }];
  
  const rowStyle = (row, rowIndex) => {
    return { overflowWrap: 'break-word',fontSize:'0.8em'};
  };

  
  
export class StrategyBoard extends Component {
    
    state={data:[],symbol:null,finished:false,nbStocks:100} 
    
    columns = [{
        dataField: 'id',
        text: '#',
        sort: true
      }, {
        dataField: 'symbol',
        text: 'Symbol',
        sort: true,
        formatter:(s)=><a className='App-link' onClick={e=>{this.props.showSymbol(s)}}>{s}</a> 
      }, {
        dataField: 'annualized_roi',
        text: 'Ptf ROI p.a.',
        sort: true, 
        formatter:(p)=>(p*100).toFixed(2)+' %' 
      },
      {
        dataField: 'annualized_bh_roi',
        text: 'Ptf BH ROI p.a.',
        sort: true, 
        formatter:(p)=>(p*100).toFixed(2)+' %' 
      },
    
      {
          dataField: 'annualized_trades',
          text: '# Trades p.a.',
          sort: true,
          formatter:(d)=>utils.formatAmount(d),
        },
        {
          dataField: 'winning_percent',
          text: 'Winning %',
          sort: true,
          formatter:(p)=>(p*100).toFixed(2)+' %' 
        },
        {
          dataField: 'maxLoss',
          text: 'Biggest Loss',
          sort: true,
          formatter:(p)=>utils.formatAmount(p),
        },
        {
            dataField: 'volatility',
            text: 'Trades vol',
            sort: true,
            formatter:(p)=>(p*100).toFixed(2)+' %' 
          },
         
          {
            dataField: 'sharpe',
            text: 'Trades Sharpe',
            sort: true,
            formatter:(p)=>utils.formatAmount(p),
          },
       ];
       strategy_columns= [
        {
            dataField: 'strategy',
            text: 'Strategy',
            sort: true,
            formatter:(p)=><a className="App-link" title={this.props.strategy_description} >{this.props.strategy_name}</a>
          },
          {
            dataField: 'symbol',
            text: '#Symbols',
            sort: true,
            formatter:(p)=>p
          }
        ]

       summary_columns = [
        {
            dataField: 'volatility',
            text: 'XS vol',
            sort: true,
            formatter:(p)=>(p*100).toFixed(2)+' %' 
          },
         
          {
            dataField: 'sharpe',
            text: 'XS Sharpe',
            sort: true,
            formatter:(p)=>utils.formatAmount(p),
          },
        {
            dataField: 'bh_volatility',
            text: 'BH XS vol',
            sort: true,
            formatter:(p)=>(p*100).toFixed(2)+' %' 
          },
          {
            dataField: 'correl',
            text: 'Correlation',
            sort: true,
            formatter:(p)=>utils.formatAmount(p),
          },
          {
            dataField: 'alpha',
            text: 'Alpha',
            sort: true,
            formatter:(p)=>(p*100).toFixed(2)+' %' 
          }
         ]
       
    async componentDidMount(){
        var data=[];
        var all_symbols=await (await getStocks()).map(s=>s.value)
        var allLength=all_symbols.length
        var symbols=[];
        for(var j=0;j<this.state.nbStocks;j++){
            symbols.push(all_symbols[Math.min(allLength-1,Math.ceil(Math.random()*allLength))])
        }       
        await symbols.forEach(async (symbol,i)=>{            
            var interval='Daily'
            this.setState({symbol:symbol})
            var serie=await getQuotes(symbol,interval)
            if(!serie||!serie['y']||!serie['y'].values||serie['y'].values.length<1){   
                data.push({id:i,symbol:symbol,interval:interval,message:'An error occured for this symbol'})
            }   
            else{         
                var strategy=strategies[this.props.strategy_name](serie)
                var stat=strategy.computeStatements();
                data.push({id:i,symbol:symbol,interval:interval,annualized_roi:stat.roi*365/stat.nbDays,annualized_bh_roi:stat.BH.roi*365/stat.nbDays,annualized_trades:stat.nbTrades*365/stat.nbDays,winning_percent:stat.nbWins/stat.nbTrades,...stat})
                this.setState({data:data})    
            }        
        })
        this.setState({finished:true})
    }
    render(){
        var all_columns=this.strategy_columns.concat(this.columns.filter(c=>!['id','symbol','correl','volatility','sharpe'].includes(c.dataField))).concat(this.summary_columns)
        var agg={id:0,symbol:'All',interval:'All',annualized_roi:0,annualized_bh_roi:0,annualized_trades:0,winning_percent:0,maxLoss:0,volatility:0,bh_volatility:0,correl:0}
        this.state.data.forEach(stat=>{
            agg.annualized_roi+=stat.annualized_roi||0;
            agg.annualized_bh_roi+=stat.annualized_bh_roi||0;
            agg.annualized_trades+=stat.annualized_trades||0;
            agg.winning_percent+=stat.winning_percent||0;
            if(stat.maxLoss<agg.maxLoss)agg.maxLoss=stat.maxLoss
        })
        var n=this.state.data.length;
        agg.symbol=n+'/'+this.state.nbStocks
        agg.annualized_roi/=n;
        agg.annualized_bh_roi/=n;
        agg.annualized_trades/=n;
        agg.winning_percent/=n;
        this.state.data.forEach(stat=>{
            agg.volatility+=Math.pow(((stat.annualized_roi||0)-agg.annualized_roi),2);
            agg.bh_volatility+=Math.pow(((stat.annualized_bh_roi||0)-agg.annualized_bh_roi),2);
            agg.correl+=((stat.annualized_roi||0)-agg.annualized_roi)*((stat.annualized_bh_roi||0)-agg.annualized_bh_roi);            
        })
        agg.volatility/=n
        agg.bh_volatility/=n
        agg.correl/=n
        agg.volatility=Math.sqrt(agg.volatility)
        agg.bh_volatility=Math.sqrt(agg.bh_volatility)
        agg.correl/=(agg.volatility*agg.bh_volatility)
        agg.alpha=agg.annualized_roi-agg.correl*agg.volatility/agg.bh_volatility*agg.annualized_bh_roi
        agg.sharpe=agg.annualized_roi/agg.volatility
        return(
            <Container className="px-1" style={{marginTop:'56px'}} > 
             <div style={{color:'black'}}>                 
        <BootstrapTable
        bootstrap4={true}
        classes="table table-striped table-sm  "
        headerClasses="table-sm small bg-secondary text-white border-secondary"
        keyField="id"
        data={ [agg] }
        columns={ all_columns }
        defaultSorted={ defaultSorted } 
        rowStyle={ rowStyle }                
        />
        </div>
       <div style={{color:'black'}}>
        <BootstrapTable
        bootstrap4={true}
        classes="table table-striped table-sm  "
        headerClasses="table-sm small bg-secondary text-white border-secondary"
        keyField="id"
        data={ this.state.data }
        columns={ this.columns }
        defaultSorted={ defaultSorted } 
        rowStyle={ rowStyle }                
        />
        </div>
        </Container>
    
        )

    }

}