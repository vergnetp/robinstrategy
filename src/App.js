import {Component} from 'react'
import './App.css';
import {getHistoSerie} from './Trading/series';
import {MyChart} from './Trading/MyChart';
import {test} from './Trading/test';
import {TradesBoard} from './Trading/TradesBoard';
import {Menu} from './Menu';
import {Container,Row,Card,CardColumns,CardDeck,Col,Jumbotron,Button} from 'react-bootstrap';

class App extends Component {
  state={serie:{serie:[],ohlc:[],volume:[]},statement:{roi:0,profit:0,irr:{rate:0},statements:[]}}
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

        <Jumbotron className="bg-dark py-4">
          <Row >
            <Col className="d-flex justify-content-center bg-success">
              <div className="p-2">
              <div>ROI</div>
              <div>{this.state.statement.roi.toFixed()} %</div>
              <div>This year</div>
              </div>
            </Col>
            <Col className="d-flex justify-content-center bg-danger">
            <div className="p-2">
              <div>Profit</div>
              <div>{this.state.statement.profit.toFixed()} USD</div>
              <div>This year</div>
              </div>
            </Col>
            <Col className="d-flex justify-content-center bg-warning">
            <div className="p-2">
              <div>IRR</div>
              <div>{this.state.statement.irr?this.state.statement.irr.rate.toFixed():'NaN'} %</div>
              <div>This year</div>
              </div>
            </Col>
          </Row> 
        </Jumbotron>

          <Card className="mt-4 p-3">
            <div  className="chart my-3">            
              <MyChart serie={this.state.serie}/>                
            </div>
          </Card>
          <Row>  
            <Col>      
            <Card className="mt-4 p-3">
              <div className="">     
                <TradesBoard statement={this.state.statement} key={this.state.statement.statements.length>0?1:0}/>       
              </div>
            </Card>
            </Col>  
            <Col>  
            <Card className="mt-4 p-3">
              <div className="">     
                <TradesBoard statement={this.state.statement} key={this.state.statement.statements.length>0?1:0}/>       
              </div>
            </Card>
            </Col>  
          </Row>
        </Container>
    </div>
  );
}}

export default App;
