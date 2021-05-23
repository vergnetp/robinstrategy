import React, { Component } from "react";
import {Form,Row,Col} from 'react-bootstrap';
import SelectSearch from 'react-select-search';
import './search-select.css';
import {getStocks} from '../Market';

export class Stocks extends Component{
    state={stocks:[]}

    async componentDidMount(){       
        var stocks=await getStocks()
        this.setState({stocks:stocks})        
    }

    render(){
    
    return (
        <Row className="my-3">            
        <Col xs={4}>
            <SelectSearch size="sm" options={this.state.stocks} 
            value="ABNB" name="stocks" placeholder="Pick a stock" 
            onChange={this.props.changeSymbol} 
             search
             filterOptions={options=>(value=>{if (!value.length)value='a' /*return [{value:null,name:'Type a letter...'}]*/;var selection=options.filter(v=>v.name.slice(0,value.length).toUpperCase()===value.toUpperCase());return selection})}
             />          
        </Col>
        <Col xs={4}>
            <SelectSearch size="sm" options={[{name:'1min',value:'1min'},{name:'1h',value:'60min'},{name:'Daily',value:'Daily'}]} 
            value="Daily" name="frequency" placeholder="Pick a frequency" 
            onChange={this.props.changeFrequency} 
             />          
        </Col>
        </Row>
    )
}
}