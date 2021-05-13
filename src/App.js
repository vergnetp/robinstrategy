import {Component} from 'react'
import './App.css';
import {getHistoSerie} from './Trading/series';
import {MyChart} from './Trading/MyChart';
import {test} from './Trading/test';
import {TradesBoard} from './Trading/TradesBoard';
import {Menu} from './Menu';
import {Container,Row,Card,CardColumns,CardDeck,Col} from 'react-bootstrap';

class App extends Component {
  state={serie:{serie:[],ohlc:[],volume:[]}}
  async componentDidMount(){
    var serie=await getHistoSerie();
    var statement=await test();
    this.setState({serie:serie,statement:statement})
  }
  render(){
  return (
    <div className="App" style={{backgroundColor:'#f2f9fa',color:'white'}}>          
        <Menu />
        <Container className="py-5 px-1" >        
          <Card className="mt-4 p-3">
            <div  className="chart my-3">            
              <MyChart serie={this.state.serie}/>                
            </div>
          </Card>
          <Row>  
            <Col>      
            <Card className="mt-4 p-3">
              <div className="">     
                <TradesBoard statement={this.state.statement} key={this.state.statement?1:0}/>       
              </div>
            </Card>
            </Col>  
            <Col>  
            <Card className="mt-4 p-3">
              <div className="">     
                <TradesBoard statement={this.state.statement} key={this.state.statement?1:0}/>       
              </div>
            </Card>
            </Col>  
          </Row>
        </Container>
    </div>
  );
}}

export default App;
