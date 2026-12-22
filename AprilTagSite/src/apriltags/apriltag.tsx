import { StrictMode } from 'react';
import { registerPage } from '../common/contexts';
import { Col, Container, ListGroup, ListGroupItem, Row, Tooltip } from 'react-bootstrap';
import { RulesProvider } from './data/RuleContext';
import { CardProvider, CardRenderer } from './ui/CardContext';
import { RuleList } from './placement_rules/RuleList';
import { RuleMakerToolbar } from './placement_rules/RuleMakerToolbar';
import { SelectionProvider } from './ui/ObjectSelector';
import { ObjectsProvider, ObjectsList } from './ui/ObjectList';

export function AprilTagSite() {
	return (
		<StrictMode>
			<RulesProvider>
				<CardProvider>
					<SelectionProvider>
						<ObjectsProvider>
							<Container fluid id="body-container">
								<Row className='border-top border-0'>
									<Col xs='auto' className='border-end border-2 tag-list d-flex flex-column' style={{'--tag-list-width': '200px'}}>
										<RuleList/>

											<ListGroupItem variant='light' hidden>
													Pinned Tags
												<Tooltip title="Pins a tag's detected position, useful for marking the floor with a temporary tag">
												</Tooltip>
											</ListGroupItem>
										<ListGroup variant='flush'>
											test
										</ListGroup>
									</Col>

									<Col className='d-flex flex-column'>
										<RuleMakerToolbar />
										<div className="bg-secondary-subtle flex-fill position-relative overflow-hidden">
											<canvas className='w-100 h-100' style={{ marginBottom: '-6px'}} data-keepfocus/>
											<CardRenderer />
										</div>
									</Col>
									
									<ObjectsList />
								</Row>
							</Container>
						</ObjectsProvider>
					</SelectionProvider>
				</CardProvider>
			</RulesProvider>
		</StrictMode>
	);
}

// Hand off to the outer React tree
registerPage(AprilTagSite);