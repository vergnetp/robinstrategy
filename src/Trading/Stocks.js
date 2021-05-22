import React, { Component } from "react";
import {Form,Row,Col} from 'react-bootstrap';
import SelectSearch from 'react-select-search';
import './search-select.css';

export class Stocks extends Component{
    state={stocks:[]}

    componentDidMount(){
        fetch('./stocks.csv').then(blob=>blob.text().then(csv=>{
            var stocks=[]
            var lines=csv.split('\n')//.slice(0,20);
            lines.forEach(line=>{
                var tokens=line.split(' - ');
                var symbol=tokens[0]
                var name=tokens[1]
                stocks.push({value:symbol,name:name})
            })
            this.setState({stocks:stocks})
        }))
    }
    render(){
    
    return (
        <Row className="my-3">            
        <Col xs={4}>
            <SelectSearch size="sm" options={this.state.stocks} 
            value="ABNB" name="stocks" placeholder="Pick a stock" 
            onChange={this.props.changeSymbol} 
             search
             filterOptions={options=>(value=>{if (!value.length) return [{value:null,name:'Type a letter...'}];var selection=options.filter(v=>v.name.slice(0,value.length).toUpperCase()===value.toUpperCase());return selection})}
             />          
        </Col>
        <Col xs={4}>
            <SelectSearch size="sm" options={[{name:'1min',value:'1min'},{name:'5min',value:'5min'},{name:'30min',value:'30min'},{name:'1h',value:'60min'},{name:'Daily',value:'Daily'}]} 
            value="5min" name="frequency" placeholder="Pick a frequency" 
            onChange={this.props.changeFrequency} 
             />          
        </Col>
        </Row>
    )
}
}