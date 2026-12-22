import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { useState } from 'react';
import { registerPage, useGlobalContext, useModals, useSiteContext, useToast } from '@app/contexts';
import { Badge, Button, ButtonGroup, ButtonToolbar, Col, Container, ListGroup, ListGroupItem, Modal, Row, Tooltip } from 'react-bootstrap';
import { RulesProvider } from '@apriltag/data/RuleContext';
import { CardProvider, CardRenderer } from '@apriltag/ui/CardContext';
import { RuleList } from '@apriltag/ui/RuleList';
import { RuleMakerToolbar } from '@apriltag/ui/RuleMakerToolbar';
import { SelectionProvider } from '@apriltag/ObjectSelector';
import { ObjectsProvider, ObjectsList } from '@apriltag/ui/ObjectList';

export function AprilTagSite() {



	return (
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
									<div className="bg-secondary-subtle flex-fill" id='tag-canvas-wrapper'>
										<canvas style={{ marginBottom: '-6px'}} data-keepfocus/>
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
	);
}

// Hand off to the outer React tree
registerPage(AprilTagSite);