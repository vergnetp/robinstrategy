import {Component} from 'react'
import './App.css';
import {getHistoSerie,getQuotes} from './Trading/series';
import {MyChart} from './Trading/MyChart';
import {test} from './Trading/test';
import {TradesBoard} from './Trading/TradesBoard';
import {Menu} from './Menu';
import {Container,Row,Card,CardColumns,CardDeck,Col,Jumbotron,Button} from 'react-bootstrap';
import {Summary} from './Trading/Summary';
import {Pie} from './Trading/Pie';
import {strategy} from './Trading/strategy';
import {Poc} from './Poc/Kitchen';


class App extends Component {
  constructor(props){
    super(props)
  this.state={showPoc:false,serie:{serie:[],ohlc:[],volume:[]},statement:{BH:{profit:0,roi:0},roi:0,profit:0,irr:{rate:0},gains:0,losses:0,nbWins:0,nbLosses:0,maxGain:0,maxLoss:0,statements:[]}}
}
  async componentDidMount(){    
    var serie=await getQuotes('ABNB','1min','stock');//getHistoSerie();// test     
    var statement=await test(serie);
    this.setState({serie:serie,statement:statement}) 
  }

  render(){
  return (
    <div className="App" style={{backgroundColor:'#f2f9fa',color:'white'}}>          
        <Menu kitchen={this.state.showPoc?'kitchen':null} toggleShowPoc={e=>this.setState({showPoc:!this.state.showPoc})}/>
        

{this.state.showPoc?<Poc/>:
  <Container className="px-1" style={{marginTop:'56px'}} >  
        <Jumbotron className=" py-4" style={{backgroundColor:'#d1d1e0'}}>
          <Row >
          <Col className="d-flex justify-content-center bg-secondary">
            <div className="p-2">
              <div>From: {strategy.formatDate(this.state.statement.start_date)}</div>
              <div>To: {strategy.formatDate(this.state.statement.end_date)}</div>
              <div>Duration: {this.state.statement.nbDays} days</div>
              </div>
            </Col>
            <Col className="d-flex justify-content-center bg-secondary">
              <div className="p-2">
              <div>ROI</div>
              <div>{this.state.statement.profit.toFixed()} {this.state.statement.currency}</div>
              <div>{(this.state.statement.roi*100).toFixed(2)} %</div>
              
              </div>
            </Col>
            
            <Col className="d-flex justify-content-center bg-secondary">
            <div className="p-2">
              <div>Roi p.a.</div>
              <div>{(this.state.statement.roi*36500/this.state.statement.nbDays).toFixed(2)} %</div>
              <div>Annualized</div>
              </div>
            </Col>
            <Col className="d-flex justify-content-center bg-secondary">
              <div className="p-2">
              <div>Buy and Hold</div>
              <div>{this.state.statement.BH.profit.toFixed()} {this.state.statement.currency}</div>
              <div>{(this.state.statement.BH.roi*100).toFixed(2)} %</div>
              
              </div>
            </Col>
          </Row> 
        </Jumbotron>

          <Card className="mt-4 p-3">
            <div  className="ochart mb-3">            
              <MyChart serie={this.state.serie} trades={this.state.statement.trades} />                
            </div>
          </Card>

          <Row className="mt-3 ">         
                <Col> 
                    <Summary title={'Gains'} data={this.state.statement.gains.toFixed(2)+' '+(this.state.statement.currency||'')} up={true} badge={(this.state.statement.gains/this.state.statement.initial_capital*100).toFixed(2)+'%'}/>
                </Col>  
                <Col>
                  <Summary title={'Losses'} data={this.state.statement.losses.toFixed(2)+' '+(this.state.statement.currency||'')} badge={(this.state.statement.losses/this.state.statement.initial_capital*100).toFixed(2)+'%'}/>
                </Col> 
                <Col>
                  <Summary title={'Max Gain'} data={this.state.statement.maxGain.toFixed(2)+' '+(this.state.statement.currency||'')}/>
                </Col>  
                <Col>
                  <Summary title={'Max Loss'} data={this.state.statement.maxLoss.toFixed(2)+' '+(this.state.statement.currency||'')}/>
                </Col>  
                <Col>
                  <Summary title={'# Wins'} data={this.state.statement.nbWins.toFixed()} up={true} badge={(this.state.statement.nbWins/(this.state.statement.nbTrades)*100).toFixed()+'%'}/>
                </Col>  
                <Col>
                  <Summary title={'# Losses'} data={this.state.statement.nbLosses.toFixed()} badge={(this.state.statement.nbLosses/(this.state.statement.nbTrades)*100).toFixed()+'%'}/>
                </Col> 
                <Col>                
                  <Pie wins_percent={this.state.statement.nbWins/(this.state.statement.nbTrades)*100} losses_percent={this.state.statement.nbLosses/(this.state.statement.nbTrades)*100}/>                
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
}
      
    </div>
  );
}}

export default App;
