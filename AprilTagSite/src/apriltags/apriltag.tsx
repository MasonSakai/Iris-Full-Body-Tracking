import { StrictMode } from 'react';
import { registerPage } from '@app/contexts';
import { Col, Container, ListGroupItem, Row, Tooltip } from 'react-bootstrap';
import { CardProvider, CardRenderer } from '@apriltag/ui/CardContext';
import { RuleList } from '@apriltag/placement_rules/RuleList';
import { RuleMakerToolbar } from '@apriltag/placement_rules/RuleMakerToolbar';
import { ObjectsList } from '@apriltag/ui/ObjectList';
import { ApriltagCanvas } from '@apriltag/ui/ApriltagCanvas';
import { LocalizationResults } from '@apriltag/ui/LocalizerResults';

// import { io } from 'socket.io-client'
// export let socket = io('/apriltag')

export function AprilTagSite() {
	return (
		<StrictMode>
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
		</StrictMode>
	);
}

// Hand off to the outer React tree
registerPage(AprilTagSite);