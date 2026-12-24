import { StrictMode } from 'react';
import { registerPage } from '../common/contexts';
import { Col, Container, ListGroup, ListGroupItem, Row, Tooltip } from 'react-bootstrap';
import { RulesProvider } from './data/RuleContext';
import { CardProvider, CardRenderer } from './ui/CardContext';
import { RuleList } from './placement_rules/RuleList';
import { RuleMakerToolbar } from './placement_rules/RuleMakerToolbar';
import { ObjectsList } from './ui/ObjectList';
import { ApriltagCanvas } from './ui/ApriltagCanvas';
import { LocalizationResults } from './ui/LocalizerResults';

// import { io } from 'socket.io-client'
// export let socket = io('/apriltag')

export function AprilTagSite() {
	return (
		<StrictMode>
			<RulesProvider>
				<CardProvider>
					<Container fluid id="body-container">
						<Row className='border-top border-0'>
							<Col xs='auto' className='border-end border-2 tag-list d-flex flex-column' style={{'--tag-list-width': '200px'}}>
								<RuleList/>

								<ListGroupItem variant='light' hidden>
										Pinned Tags
									<Tooltip title="Pins a tag's detected position, useful for marking the floor with a temporary tag">
									</Tooltip>
								</ListGroupItem>

								<LocalizationResults />
							</Col>

							<Col className='d-flex flex-column'>
								<RuleMakerToolbar />
								<div className="bg-secondary-subtle flex-fill position-relative overflow-hidden">
									<ApriltagCanvas />
									<CardRenderer />
								</div>
							</Col>
							
							<ObjectsList />
						</Row>
					</Container>
				</CardProvider>
			</RulesProvider>
		</StrictMode>
	);
}

// Hand off to the outer React tree
registerPage(AprilTagSite);