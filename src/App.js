import {Component} from 'react'
import './App.css';
import {getHistoSerie} from './Trading/series';
import {MyChart} from './Trading/MyChart';

class App extends Component {
  state={serie:{serie:[],ohlc:[],volume:[]}}
  async componentDidMount(){
    var serie=await getHistoSerie();
    this.setState({serie:serie})
  }
  render(){
  return (
    <div className="App">
          
        <p>
          Edit <code>src/App.js</code> and save to reload.
        </p>
        <MyChart serie={this.state.serie}/>
        
    
    </div>
  );
}}

export default App;
