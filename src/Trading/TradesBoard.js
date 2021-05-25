import React, { Component } from "react";
import BootstrapTable from 'react-bootstrap-table-next';
import 'bootstrap/dist/css/bootstrap.min.css'
import 'react-bootstrap-table-next/dist/react-bootstrap-table2.min.css';

const columns = [{
  dataField: 'trade_id',
  text: 'Trade ID',
  sort: true
}, {
  dataField: 'type',
  text: 'Type',
  sort: true
}, {
  dataField: 'signal',
  text: 'Signal',
  sort: true,  
},
{
    dataField: 'date',
    text: 'Date',
    sort: true,
    formatter:(d)=>new Date(d).toLocaleString(),
  },
  {
    dataField: 'price',
    text: 'Price',
    sort: true,
    formatter:(p)=>p.toFixed(4),
  },
  {
    dataField: 'qty',
    text: 'Quantity',
    sort: true,
    formatter:(p)=>p.toFixed(2),
  },
  {
    dataField: 'profit',
    text: 'Profit',
    sort: true,
    formatter:p=>p.toFixed(2)
  }
  ,
  {
    dataField: 'roi',
    text: 'ROI',
    sort: true,
    formatter:r=>(r*100).toFixed(2)+' %'
  },
  ,
  {
    dataField: 'annualized_roi',
    text: 'ROI p.a.',
    sort: true,
    formatter:r=>(r*100).toFixed(2)+' %'
  }
];

const defaultSorted = [{
  dataField: 'trade_id',
  order: 'asc'
}];

const rowStyle = (row, rowIndex) => {
  return { overflowWrap: 'break-word',fontSize:'0.8em'};
};

export class TradesBoard extends Component {
    
    render(){
      var data=[]
      if(this.props.statement) {    
        this.props.statement.statements.forEach(s=>{
            s.trades.forEach(t=>{
                data.push({trade_id:t.trade_id,type:t.event.type,signal:t.event.reason,date:t.date,qty:t.qty,price:t.price,profit:s.profit,roi:s.roi,annualized_roi:s.annualized_roi});
            })
          })      
        }       
        return (
            <div style={{color:'black'}}>
                <BootstrapTable
                bootstrap4={true}
                classes="table table-striped table-sm  "
                headerClasses="table-sm small bg-secondary text-white border-secondary"
                keyField="id"
                data={ data }
                columns={ columns }
                defaultSorted={ defaultSorted } 
                rowStyle={ rowStyle }                
                />
            </div>
        );
    }

}