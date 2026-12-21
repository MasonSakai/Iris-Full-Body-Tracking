import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { useState } from 'react';
import { registerPage, useGlobalContext, useModals, useSiteContext, useToast } from '@app/contexts';
import { Badge, Button, ButtonGroup, ButtonToolbar, Col, Container, ListGroup, ListGroupItem, Modal, Row, Tooltip } from 'react-bootstrap';
import { RulesProvider } from '@apriltag/data/RuleContext';
import { CardProvider, CardRenderer } from '@apriltag/ui/CardContext';
import { RuleList } from '@apriltag/ui/RuleList';
import { RuleMakerToolbar } from '@apriltag/ui/RuleMakerToolbar';

export function AprilTagSite() {



	return (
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
							<ListGroup variant='flush'>
								test
							</ListGroup>
						</Col>

						<Col className='d-flex flex-column'>
							<RuleMakerToolbar />
							<div className="bg-secondary-subtle flex-fill" id='tag-canvas-wrapper'>
								<canvas style={{ marginBottom: '-6px'}} keepfocus/>
								<CardRenderer />
							</div>
						</Col>
						
						<Col xs='auto' className='border-start border-2 tag-list d-flex flex-column'>
							<ListGroup variant='flush'>
								<Button variant='outline-secondary' className='list-group-item'>Refresh</Button>

								<ListGroupItem variant='light' className='d-flex justify-content-between align-items-center'>
										Detectors
										<a className="btn badge btn-outline-info rounded-pill ms-3" href="/apriltag/detectors/new">+</a>
								</ListGroupItem>

								<ListGroupItem variant='light' className='d-flex justify-content-between align-items-center'>
										Known Tags
										<Badge pill>0</Badge>
								</ListGroupItem>

								<ListGroupItem variant='light' className='d-flex justify-content-between align-items-center'>
										Found Tags
										<Badge pill>0</Badge>
								</ListGroupItem>

								<ListGroupItem variant='light' className='d-flex justify-content-between align-items-center'>
										Cameras
										<a className="btn badge btn-outline-info rounded-pill ms-3" href="/cameras/new">+</a>
								</ListGroupItem>

								<ListGroupItem variant='light' className='p-0' />
							</ListGroup>
						</Col>
					</Row>
				</Container>
			</CardProvider>
		</RulesProvider>
	);
}

// Hand off to the outer React tree
registerPage(AprilTagSite);