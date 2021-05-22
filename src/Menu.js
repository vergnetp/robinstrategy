import {Component} from 'react'
import {Nav,Navbar,Button,Form,FormControl,NavDropdown} from 'react-bootstrap';
export class Menu extends Component{

    render(){
        return (
          <div>
            <Navbar fixed="top" bg="white"  expand="lg">
            <Navbar.Brand href="#home" style={{marginLeft:'1em'}}>
            <img
              alt=""
              src="/favicon-32x32.png"
              width="28"
              height="28"
              className="d-inline-block align-top ml-3"
            />{' '}
              {this.props.kitchen?'Recipe-Sublime':'Robin Strategy'}
            </Navbar.Brand>
              <Navbar.Toggle aria-controls="basic-navbar-nav justify-content-end" />
              <Navbar.Collapse id="basic-navbar-nav" >
                {/* <Nav className="mr-auto">
                  <Nav.Link href="#home">Home</Nav.Link>  
                </Nav>   */}
                <Nav className="justify-content-end" activeKey="/home" style={{ width: "100%",marginRight:'1em' }}>
                  <Nav.Item>
                    <Nav.Link href="" onClick={this.props.toggleShowPoc}>About</Nav.Link>
                  </Nav.Item>
                  <NavDropdown title={this.props.kitchen?"Recipes":"Assets"} id="basic-nav-dropdown">
                    <NavDropdown.Item >Stocks</NavDropdown.Item>                    
                    {/* <NavDropdown.Divider />  */}                   
                  </NavDropdown>
                  <NavDropdown title={this.props.kitchen?"Ingredients":"Strategies"} id="basic-nav-dropdown">
                    <NavDropdown.Item onSelect={e=>this.props.changeStrategy('3 ups')}>3 ups</NavDropdown.Item>  
                    <NavDropdown.Item  onSelect={e=>this.props.changeStrategy('3 downs')}>3 downs</NavDropdown.Item>                  
                    {/* <NavDropdown.Divider />  */}                   
                  </NavDropdown>        
                                      
                </Nav>      
            </Navbar.Collapse>
            </Navbar>  
        </div>
      )  
    }
}