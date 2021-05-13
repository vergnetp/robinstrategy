import {Component} from 'react'
import './App.css';
import {getHistoSerie} from './Trading/series';
import {MyChart} from './Trading/MyChart';
import {test} from './Trading/test';
import {TradesBoard} from './Trading/TradesBoard';

class App extends Component {
  state={serie:{serie:[],ohlc:[],volume:[]}}
  async componentDidMount(){
    var serie=await getHistoSerie();
    var statement=await test();
    this.setState({serie:serie,statement:statement})
  }
  render(){
  return (
    <div className="App">
          
        <p>
          Edit <code>src/App.js</code> and save to reload.
        </p>
        <MyChart serie={this.state.serie}/>
        <TradesBoard statement={this.state.statement} key={this.state.statement?1:0}/>
    
    </div>
  );
}}

export default App;
