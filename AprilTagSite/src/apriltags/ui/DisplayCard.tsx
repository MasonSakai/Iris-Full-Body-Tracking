import { useLayoutEffect, useState, type ReactNode } from "react";
import { Button, Card, Form, InputGroup } from "react-bootstrap";
import { useCard } from "@apriltag/ui/CardContext";

export type CardDefinition = {
	title: string;
	icon?: string;

	onRename?: (name: string) => void;
	onConfirm?: () => boolean;
	onDismiss?: () => void;

	children: ReactNode;
}

export function DisplayCard({title, icon, onRename, onConfirm, onDismiss, children} : CardDefinition) {
	const { closeCard } = useCard();

	const [name, setName] = useState<string>(title ?? '');

	useLayoutEffect(() => {
		if (title) setName(title);
	}, [title])

	return (
		<Card bg="body-secondary" id='card-overlay'>
			<Card.Header className="input-group input-group-sm p-0">
				{ icon && <InputGroup.Text as='i' className={`bi ${icon}`} /> }
				<Form.Control type='text' aria-label="Rename" value={name} onChange={ev => setName(ev.target.value)} disabled={!onRename}/>
				{
					onRename && <Button
						variant="outline-secondary"
						className="bi bi-pencil-square"
						onClick={() => onRename(name)}
					/>
				}
				{
					onConfirm && <Button
						variant="outline-success"
						className="bi bi-check-lg"
						onClick={() => onConfirm() && closeCard()}
					/>
				}
				<Button
					variant="outline-danger"
					className="bi bi-x-lg"
					onClick={() => { onDismiss?.(); closeCard(); }}
				/>
			</Card.Header>
			<Card.Body>{ children }</Card.Body>
		</Card>
	);
}