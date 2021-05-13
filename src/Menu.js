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
              Robin Strategy
            </Navbar.Brand>
              <Navbar.Toggle aria-controls="basic-navbar-nav justify-content-end" />
              <Navbar.Collapse id="basic-navbar-nav" >
                {/* <Nav className="mr-auto">
                  <Nav.Link href="#home">Home</Nav.Link>  
                </Nav>   */}
                <Nav className="justify-content-end" activeKey="/home" style={{ width: "100%",marginRight:'1em' }}>
                  <Nav.Item>
                    <Nav.Link href="/home">Active</Nav.Link>
                  </Nav.Item>
                  <NavDropdown title="Dropdown" id="basic-nav-dropdown">
                    <NavDropdown.Item href="#action/3.1">Action</NavDropdown.Item>
                    <NavDropdown.Item href="#action/3.2">Another action</NavDropdown.Item>
                    <NavDropdown.Item href="#action/3.3">Something</NavDropdown.Item>
                    <NavDropdown.Divider />
                    <NavDropdown.Item href="#action/3.4">Separated link</NavDropdown.Item>
                  </NavDropdown>
                  <Nav.Item>
                    <Nav.Link eventKey="link-1">Link</Nav.Link>
                  </Nav.Item>            
                                      
                </Nav>      
            </Navbar.Collapse>
            </Navbar>  
        </div>
      )  
    }
}