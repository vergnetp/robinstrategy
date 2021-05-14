import {Component} from 'react'
import './App.css';
import {getHistoSerie} from './Trading/series';
import {MyChart} from './Trading/MyChart';
import {test} from './Trading/test';
import {TradesBoard} from './Trading/TradesBoard';
import {Menu} from './Menu';
import {Container,Row,Card,CardColumns,CardDeck,Col,Jumbotron,Button} from 'react-bootstrap';
import 'bootstrap/dist/css/bootstrap.min.css'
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

        <Jumbotron className=" py-4" style={{backgroundColor:'#d1d1e0'}}>
          <Row >
            <Col className="d-flex justify-content-center bg-secondary">
              <div className="p-2">
              <div>ROI</div>
              <div>{this.state.statement.roi.toFixed()} %</div>
              <div>This year</div>
              </div>
            </Col>
            <Col className="d-flex justify-content-center bg-secondary">
            <div className="p-2">
              <div>Profit</div>
              <div>{this.state.statement.profit.toFixed()} USD</div>
              <div>This year</div>
              </div>
            </Col>
            <Col className="d-flex justify-content-center bg-secondary">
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

          <Row style={{    color: '#5e6e82'}}>  
            <Col>      
            <Card className="mt-4 p-3">
              <div className="">
              {this.state.statement.gains}
              {this.state.statement.losses}
              {this.state.statement.nbWins}
              {this.state.statement.nbLosses}
              {this.state.statement.maxLoss}
              {this.state.statement.maxGain}
              </div>
            </Card>
            </Col>


            <Col>  
            
            <Card className="mt-4 p-3">
              <div className="">  
              <Row>  
                <Col> 
                    <div className="card h-md-100">
                      <div className="card-header pb-0" style={{borderBottom: '0'}}>
                        <h6 className="mb-0 mt-2 d-flex align-items-center">Total Gains</h6>
                      </div>
                      <div className="card-body d-flex align-items-end">
                        <div className="row flex-grow-1">
                          <div className="col">
                            <div className="fs-4 font-weight-normal text-sans-serif text-700 line-height-1 mb-1">$47K</div>
                            <span style={{backgroundColor:'#ccf6e4'}} className="badge badge-pill fs--2"><span style={{color:'#00864e'}}>+3.5%</span></span>
                          </div>
                        </div>
                      </div>
                    </div>
                </Col>  
                <Col>
                  <div className="card h-md-100">
                    <div className="card-header pb-0" style={{borderBottom: '0'}}>
                      <h6 className="mb-0 mt-2 d-flex align-items-center">Total Gains</h6>
                    </div>
                    <div className="card-body d-flex align-items-end">
                      <div className="row flex-grow-1">
                        <div className="col">
                          <div className="fs-4 font-weight-normal text-sans-serif text-700 line-height-1 mb-1">$47K</div>
                          <span style={{backgroundColor:'#ccf6e4'}} className="badge badge-pill fs--2"><span style={{color:'#00864e'}}>+3.5%</span></span>
                        </div>
                      </div>
                    </div>
                  </div>
                </Col> 
                </Row> 
              </div>
            </Card>           
            </Col> 

          </Row>


          <Row>  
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
