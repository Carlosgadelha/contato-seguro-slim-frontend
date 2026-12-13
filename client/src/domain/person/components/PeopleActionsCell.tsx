import { Button, Space } from 'antd';

import { EditOutlined } from '@ant-design/icons';

import { usePeopleContext } from '../People.context';
import type { Person } from '../person.type';

type Props = { person: Person.Model };

/** Pessoas não podem ser excluídas pela interface: a célula só oferece edição. */
export function PeopleActionsCell({ person }: Props) {
    const { setPersonId, setIsEditModalVisible } = usePeopleContext();

    const handleEdit = () => {
        setPersonId(person.id);
        setIsEditModalVisible(true);
    };

    return (
        <Space size="middle">
            <Button
                type="text"
                icon={<EditOutlined />}
                title="Editar"
                onClick={handleEdit}
            />
        </Space>
    );
}
